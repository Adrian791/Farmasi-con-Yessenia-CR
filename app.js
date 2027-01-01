/* =========================================
   FARMASI CON YESSENIA
   TIENDA PUBLICA
========================================= */

import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
    getFirestore,
    collection,
    onSnapshot,
    getDocs,
    runTransaction,
    serverTimestamp,
    doc
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";



/* =========================================
   CONEXION CON FIREBASE
========================================= */

const firebaseConfig = {
    apiKey: "AIzaSyByFYBoftzsvPPtnYWsh9GR_e08FJAcN2o",
    authDomain: "farmasi-con-yessenia-ac1d3.firebaseapp.com",
    projectId: "farmasi-con-yessenia-ac1d3",
    storageBucket: "farmasi-con-yessenia-ac1d3.firebasestorage.app",
    messagingSenderId: "911034880264",
    appId: "1:911034880264:web:c7f2fdc27150f57ab45cbd"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

console.log("Tienda pública conectada a Firebase");


/* =========================================
   VARIABLES
========================================= */

let productos = [];
let categorias = [];
let carrito = [];
let productoSeleccionado = null;
let categoriaSeleccionada = "Todas";

const catalogo = document.getElementById("catalogo");
const listaCategorias = document.getElementById("listaCategorias");
const buscadorProductos = document.getElementById("buscadorProductos");

const modalProducto = document.getElementById("modalProducto");
const carritoElemento = document.getElementById("carrito");


/* =========================================
   FORMATO DE PRECIOS
========================================= */

function formatoPrecio(precio) {
    return Number(precio || 0).toLocaleString("es-CR", {
        style: "currency",
        currency: "CRC",
        maximumFractionDigits: 0
    });
}


/* =========================================
   PROTECCION DE TEXTO HTML
========================================= */

function escaparHTML(texto) {
    return String(texto ?? "").replace(/[&<>"']/g, caracter => {
        const caracteres = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return caracteres[caracter];
    });
}


/* =========================================
   CARGAR PRODUCTOS DESDE FIREBASE
========================================= */

function cargarProductosFirebase() {

    onSnapshot(
        collection(db, "productos"),

        (snapshot) => {

            productos = snapshot.docs.map(documento => ({
                id: documento.id,
                ...documento.data()
            }));

            console.log("Productos cargados:", productos.length);

            mostrarProductos();
            mostrarCategorias();
        },

        (error) => {
            console.error("Error cargando productos:", error);

            catalogo.innerHTML = `
                <p class="mensaje-vacio">
                    No fue posible cargar los productos.
                    Intentá actualizar la página.
                </p>
            `;
        }
    );
}


/* =========================================
   CARGAR CATEGORIAS DESDE FIREBASE
========================================= */

function cargarCategoriasFirebase() {

    onSnapshot(
        collection(db, "categorias"),

        (snapshot) => {

            categorias = snapshot.docs.map(documento => ({
                id: documento.id,
                ...documento.data()
            }));

            mostrarCategorias();
            mostrarProductos();

            console.log("Categorías cargadas:", categorias.length);
        },

        (error) => {
            console.error("Error cargando categorías:", error);
        }
    );
}

/* =========================================
   CARGAR PORTADA DESDE FIREBASE
========================================= */

function cargarPortadaFirebase() {

    onSnapshot(
        doc(db, "configuracion", "portada"),

        (documento) => {

            const imagenPortada = document.getElementById("imagenPortada");
            if (!imagenPortada) return;

            const url = documento.exists()
                ? (documento.data().imagen || "")
                : "";

            if (url) {
                imagenPortada.src = url;
                imagenPortada.hidden = false;
            } else {
                imagenPortada.src = "";
                imagenPortada.hidden = true;
            }
        },

        (error) => {
            console.error("Error cargando portada:", error);
        }
    );
}

/* =========================================
   MOSTRAR CATEGORIAS
========================================= */

function mostrarCategorias() {

    if (!listaCategorias) return;

    let html = `
        <button
            type="button"
            class="tarjeta-categoria"
            data-categoria="Todas"
        >
            Todas las categorías
        </button>
    `;

    categorias.forEach(categoria => {

        const nombre = categoria.nombre || categoria.nombreCategoria || "";

        if (!nombre) return;

        html += `
            <button
                type="button"
                class="tarjeta-categoria"
                data-categoria="${escaparHTML(categoria.id)}"
            >
                ${escaparHTML(nombre)}
            </button>
        `;
    });

    listaCategorias.innerHTML = html;

    listaCategorias.querySelectorAll("[data-categoria]").forEach(boton => {

        boton.addEventListener("click", () => {

            categoriaSeleccionada = boton.dataset.categoria;

            mostrarProductos();

            document.getElementById("productos")?.scrollIntoView({
                behavior: "smooth"
            });
        });
    });
}


/* =========================================
   VISOR DE FOTO EN TAMAÑO NORMAL
========================================= */

function abrirFotoGrande(urlImagen, tituloImagen = "", descripcionImagen = "") {
    if (!urlImagen) return;

    let visor = document.getElementById("visorFotoGrande");

    if (!visor) {
        visor = document.createElement("div");
        visor.id = "visorFotoGrande";
        visor.style.cssText = `
            position: fixed;
            inset: 0;
            z-index: 9999;
            background: rgba(74, 63, 68, 0.45);
            backdrop-filter: blur(2px);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 16px;
        `;

        visor.innerHTML = `
            <div style="
                position: relative;
                background: #ffffff;
                border: 1px solid #ebd3de;
                border-radius: 16px;
                padding: 16px;
                max-width: 360px;
                width: 90%;
                text-align: center;
                box-shadow: 0 10px 28px rgba(123, 40, 90, 0.18);
            ">
                <button
                    type="button"
                    id="cerrarVisorFoto"
                    aria-label="Cerrar imagen"
                    style="
                        position: absolute;
                        top: 10px;
                        right: 12px;
                        background: #f7e9ef;
                        color: #9e5470;
                        border: 1px solid #ebd3de;
                        border-radius: 50%;
                        width: 30px;
                        height: 30px;
                        font-size: 15px;
                        font-weight: 800;
                        cursor: pointer;
                    "
                >✕</button>
                <img
                    id="imgVisorGrande"
                    src=""
                    alt=""
                    style="
                        width: 100%;
                        max-height: 280px;
                        object-fit: contain;
                        border-radius: 10px;
                        margin-top: 8px;
                    "
                >
                <p
                    id="textoVisorGrande"
                    style="
                        color: #7b285a;
                        margin-top: 10px;
                        font-size: 15px;
                        font-weight: 700;
                    "
                ></p>
                <p
                    id="descVisorGrande"
                    style="
                        color: #5c4b51;
                        margin-top: 6px;
                        font-size: 13px;
                        line-height: 1.4;
                    "
                ></p>
            </div>
        `;

        document.body.appendChild(visor);

        visor.addEventListener("click", (e) => {
            if (e.target === visor || e.target.id === "cerrarVisorFoto") {
                visor.style.display = "none";
            }
        });
    }

    const img = document.getElementById("imgVisorGrande");
    const texto = document.getElementById("textoVisorGrande");
    const desc = document.getElementById("descVisorGrande");

    img.src = urlImagen;
    img.alt = tituloImagen;
    texto.textContent = tituloImagen;
    desc.textContent = descripcionImagen;
    desc.style.display = descripcionImagen ? "block" : "none";
    visor.style.display = "flex";
}

document.getElementById("imagenDetalleProducto")?.addEventListener("click", function () {
    if (this.src) {
        const desc = productoSeleccionado?.descripcion || productoSeleccionado?.detalle || "";
        abrirFotoGrande(this.src, this.alt || "", desc);
    }
});

/* =========================================
   MOSTRAR PRODUCTOS
========================================= */

function mostrarProductos() {

    if (!catalogo) return;

    const busqueda = buscadorProductos
        ? buscadorProductos.value.toLowerCase().trim()
        : "";

    let filtrados = productos.filter(producto => {

        const nombre = String(producto.nombre || "").toLowerCase();

        const coincideBusqueda = nombre.includes(busqueda);

        let coincideCategoria = true;

        if (categoriaSeleccionada !== "Todas") {

            coincideCategoria =
                producto.categoriaId === categoriaSeleccionada ||
                producto.categoriaNombre === categoriaSeleccionada;
        }

        return coincideBusqueda && coincideCategoria;
    });

    if (filtrados.length === 0) {

        catalogo.innerHTML = `
            <p class="mensaje-vacio">
                No encontramos productos disponibles.
            </p>
        `;

        return;
    }

    catalogo.innerHTML = filtrados.map(producto => {

        const nombre = escaparHTML(producto.nombre || "Producto");
        const descripcion = escaparHTML(producto.descripcion || producto.detalle || "");
        const precio = formatoPrecio(producto.precio);
        const imagen = producto.imagen || "";
        const cantidad = Number(producto.cantidad || 0);

        return `
            <article class="tarjeta-producto">

                ${
                    imagen
                    ? `
                        <img
                            src="${escaparHTML(imagen)}"
                            alt="${nombre}"
                            loading="lazy"
                            class="foto-ampliable"
                            data-foto="${escaparHTML(imagen)}"
                            data-nombre="${nombre}"
                            data-descripcion="${descripcion}"
                            style="cursor: zoom-in;"
                            title="Toca para ver la foto"
                        >
                    `
                    : `
                        <div class="imagen-sin-producto">
                            🌸
                        </div>
                    `
                }

                <div class="contenido-producto">

                    <h3>${nombre}</h3>

                    <p class="precio-producto">
                        ${precio}
                    </p>

                    <p>
                        ${
                            cantidad > 0
                            ? "Disponible"
                            : "Agotado"
                        }
                    </p>

                    <button
                        type="button"
                        class="boton-producto"
                        data-producto="${escaparHTML(producto.id)}"
                    >
                        Ver producto
                    </button>

                </div>

            </article>
        `;

    }).join("");

    catalogo.querySelectorAll(".foto-ampliable").forEach(img => {
        img.addEventListener("click", (e) => {
            e.stopPropagation();
            abrirFotoGrande(img.dataset.foto, img.dataset.nombre, img.dataset.descripcion);
        });
    });

    catalogo.querySelectorAll("[data-producto]").forEach(boton => {
        boton.addEventListener("click", () => {
            abrirDetalleProducto(boton.dataset.producto);
        });
    });
}


/* =========================================
   BUSCADOR
========================================= */

if (buscadorProductos) {

    buscadorProductos.addEventListener("input", () => {

        mostrarProductos();
    });
}


/* =========================================
   ABRIR DETALLE DEL PRODUCTO
========================================= */

function abrirDetalleProducto(id) {

    productoSeleccionado = productos.find(producto => producto.id === id);

    if (!productoSeleccionado) return;

    const imagen = document.getElementById("imagenDetalleProducto");
    const nombre = document.getElementById("nombreDetalleProducto");
    const descripcion = document.getElementById("descripcionDetalleProducto");
    const precio = document.getElementById("precioDetalleProducto");
    const existencia = document.getElementById("existenciaDetalleProducto");
    const cantidad = document.getElementById("cantidadDetalleProducto");

    nombre.textContent = productoSeleccionado.nombre || "Producto";
    
    if (descripcion) {
        const textoDesc = productoSeleccionado.descripcion || productoSeleccionado.detalle || "";
        descripcion.textContent = textoDesc;
        descripcion.style.display = textoDesc ? "block" : "none";
    }

    precio.textContent = formatoPrecio(productoSeleccionado.precio);

    // Restamos las unidades que el cliente ya metió a su carrito
    const enCarrito = carrito.find(item => item.id === id)?.cantidad || 0;
    const stockTotal = Number(productoSeleccionado.cantidad || 0);
    const stockDisponible = Math.max(0, stockTotal - enCarrito);

    existencia.textContent = stockDisponible > 0
        ? `Disponibles: ${stockDisponible}`
        : (enCarrito > 0 ? "Ya agregaste todas las existencias a tu carrito" : "Producto agotado");

    imagen.src = productoSeleccionado.imagen || "";
    imagen.alt = productoSeleccionado.nombre || "Producto";

    cantidad.value = stockDisponible > 0 ? 1 : 0;
    cantidad.max = stockDisponible;
    cantidad.min = 1;

    const botonAgregar = document.getElementById("agregarAlCarrito");

    botonAgregar.disabled = stockDisponible <= 0;
    botonAgregar.textContent = stockDisponible > 0
        ? "Agregar al carrito"
        : (enCarrito > 0 ? "Límite alcanzado en carrito" : "Producto agotado");

    modalProducto.hidden = false;
}

/* =========================================
   CERRAR DETALLE DEL PRODUCTO
========================================= */

document.getElementById("cerrarModal")?.addEventListener("click", () => {

    modalProducto.hidden = true;

    productoSeleccionado = null;
});


modalProducto?.addEventListener("click", (evento) => {

    if (evento.target === modalProducto) {

        modalProducto.hidden = true;

        productoSeleccionado = null;
    }
});


/* =========================================
   AGREGAR PRODUCTO AL CARRITO
========================================= */

document.getElementById("agregarAlCarrito")?.addEventListener("click", () => {

    if (!productoSeleccionado) return;

    const cantidadInput = document.getElementById("cantidadDetalleProducto");

    const cantidad = Number(cantidadInput.value);

    const stock = Number(productoSeleccionado.cantidad || 0);

    if (!Number.isInteger(cantidad) || cantidad < 1) {

        alert("Ingresá una cantidad válida.");

        return;
    }

    if (cantidad > stock) {

        alert("No hay suficiente existencia de este producto.");

        return;
    }

    const existente = carrito.find(item => item.id === productoSeleccionado.id);

    const cantidadActual = existente ? existente.cantidad : 0;

    if (cantidadActual + cantidad > stock) {

        alert("La cantidad supera las existencias disponibles.");

        return;
    }

    if (existente) {

        existente.cantidad += cantidad;

    } else {

        carrito.push({
            id: productoSeleccionado.id,
            nombre: productoSeleccionado.nombre,
            precio: Number(productoSeleccionado.precio || 0),
            cantidad: cantidad,
            imagen: productoSeleccionado.imagen || ""
        });
    }

    actualizarCarrito();

    modalProducto.hidden = true;

    productoSeleccionado = null;

    alert("Producto agregado al carrito.");
});


/* =========================================
   ACTUALIZAR CARRITO
========================================= */

function actualizarCarrito() {

    const lista = document.getElementById("listaCarrito");
    const totalElemento = document.getElementById("totalCarrito");
    const contador = document.getElementById("contadorCarrito");
    const resumen = document.getElementById("resumenUnidades");

    let total = 0;
    let unidades = 0;

    carrito.forEach(item => {

        total += item.precio * item.cantidad;

        unidades += item.cantidad;
    });

    if (contador) {
        contador.textContent = unidades;
    }

    if (resumen) {
        resumen.textContent = `${unidades} productos`;
    }

    if (totalElemento) {
        totalElemento.textContent = `Total: ${formatoPrecio(total)}`;
    }

    if (!lista) return;

    if (carrito.length === 0) {

        lista.innerHTML = `
            <p class="mensaje-vacio">
                Tu carrito está vacío.
                Agregá productos para comenzar.
            </p>
        `;

        return;
    }

    lista.innerHTML = carrito.map(item => {

        return `
            <div class="item-carrito">

                <div>
                    <strong>${escaparHTML(item.nombre)}</strong>

                    <p>
                        ${formatoPrecio(item.precio)}
                    </p>

                    <p>
                        Cantidad: ${item.cantidad}
                    </p>
                </div>

                <div>

                    <button
                        type="button"
                        data-restar="${escaparHTML(item.id)}"
                    >
                        −
                    </button>

                    <button
                        type="button"
                        data-sumar="${escaparHTML(item.id)}"
                    >
                        +
                    </button>

                    <button
                        type="button"
                        data-eliminar="${escaparHTML(item.id)}"
                    >
                        Eliminar
                    </button>

                </div>

            </div>
        `;

    }).join("");


    lista.querySelectorAll("[data-sumar]").forEach(boton => {

        boton.addEventListener("click", () => {

            cambiarCantidad(boton.dataset.sumar, 1);
        });
    });


    lista.querySelectorAll("[data-restar]").forEach(boton => {

        boton.addEventListener("click", () => {

            cambiarCantidad(boton.dataset.restar, -1);
        });
    });


    lista.querySelectorAll("[data-eliminar]").forEach(boton => {

        boton.addEventListener("click", () => {

            eliminarDelCarrito(boton.dataset.eliminar);
        });
    });
}


/* =========================================
   CAMBIAR CANTIDAD
========================================= */

function cambiarCantidad(id, cambio) {

    const item = carrito.find(producto => producto.id === id);

    if (!item) return;

    const productoFirebase = productos.find(producto => producto.id === id);

    const stock = Number(productoFirebase?.cantidad || 0);

    const nuevaCantidad = item.cantidad + cambio;

    if (nuevaCantidad < 1) return;

    if (nuevaCantidad > stock) {

        alert("No hay más existencias disponibles.");

        return;
    }

    item.cantidad = nuevaCantidad;

    actualizarCarrito();
}


/* =========================================
   ELIMINAR PRODUCTO DEL CARRITO
========================================= */

function eliminarDelCarrito(id) {

    carrito = carrito.filter(item => item.id !== id);

    actualizarCarrito();
}


/* =========================================
   ABRIR CARRITO
========================================= */

document.getElementById("abrirCarrito")?.addEventListener("click", () => {

    carritoElemento.hidden = false;

    carritoElemento.classList.add("carrito-abierto");
});


/* =========================================
   CERRAR CARRITO
========================================= */

function cerrarCarrito() {

    carritoElemento.classList.remove("carrito-abierto");

    carritoElemento.hidden = true;
}


document.getElementById("cerrarCarrito")?.addEventListener("click", cerrarCarrito);


/* =========================================
   BOTON EXPLORAR PRODUCTOS
========================================= */

document.querySelector(".contenido-portada a")?.addEventListener("click", () => {

    cerrarCarrito();
});


/* =========================================
   VACIAR CARRITO
========================================= */

document.getElementById("vaciarCarrito")?.addEventListener("click", () => {

    if (carrito.length === 0) return;

    const confirmar = confirm("¿Querés vaciar todo el carrito?");

    if (!confirmar) return;

    carrito = [];

    actualizarCarrito();
});


/* =========================================
   GUARDAR PEDIDO EN FIREBASE
========================================= */
/* =========================================
   MOSTRAR / OCULTAR CAMPO DE ABONO
========================================= */

document.getElementById("formaPagoCliente")?.addEventListener("change", (evento) => {
    const bloqueAbono = document.getElementById("bloqueAbonoCliente");
    const inputAbono = document.getElementById("montoAbonoCliente");
    if (!bloqueAbono) return;

    if (evento.target.value === "abono") {
        bloqueAbono.hidden = false;
    } else {
        bloqueAbono.hidden = true;
        if (inputAbono) inputAbono.value = "";
    }
});

/* =========================================
   GUARDAR PEDIDO Y REGISTRAR CLIENTE AUTOMÁTICO
========================================= */

async function guardarPedidoYClienteFirebase(nombre, telefono, formaPago, montoAbono) {
    const productosPedido = carrito.map(item => ({
        productoId: item.id,
        nombre: item.nombre,
        precio: item.precio,
        cantidad: item.cantidad,
        subtotal: item.precio * item.cantidad
    }));

    const total = productosPedido.reduce((suma, item) => suma + item.subtotal, 0);

    let abonoInicial = 0;
    if (formaPago === "contado") {
        abonoInicial = total;
    } else if (formaPago === "abono") {
        abonoInicial = Math.min(total, Math.max(0, Number(montoAbono) || 0));
    }

    const saldoDeEstaCompra = Math.max(0, total - abonoInicial);

    const soloDigitos = (txt) => String(txt || "").replace(/\D/g, "").slice(-8);
    const normalizarTexto = (txt) => String(txt || "")
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

    const telBuscado = soloDigitos(telefono);
    const nombreBuscado = normalizarTexto(nombre);

    const consultaClientes = await getDocs(collection(db, "clientes"));
    const clienteExistente = consultaClientes.docs.find(d => {
        const datos = d.data();
        const telGuardado = soloDigitos(datos.telefono);
        const nombreGuardado = normalizarTexto(datos.nombre);
        return (telBuscado && telGuardado === telBuscado) || (nombreBuscado && nombreGuardado === nombreBuscado);
    });

    await runTransaction(db, async (transaction) => {
        let referenciaCliente;

        if (clienteExistente) {
            referenciaCliente = doc(db, "clientes", clienteExistente.id);
            transaction.update(referenciaCliente, {
                nombre,
                telefono
            });
        } else {
            referenciaCliente = doc(collection(db, "clientes"));
            transaction.set(referenciaCliente, {
                nombre,
                telefono,
                totalCompras: 0,
                totalAbonos: 0,
                saldo: 0,
                estado: "Al día",
                fechaRegistro: new Date()
            });
        }

        const pedidoRef = doc(collection(db, "pedidos"));
        transaction.set(pedidoRef, {
            cliente: nombre,
            clienteId: referenciaCliente.id,
            telefono,
            productos: productosPedido,
            total,
            abonoInicial,
            saldoPendiente: saldoDeEstaCompra,
            formaPago,
            estado: "Pendiente",
            fecha: new Date()
        });
    });

    return { total, abonoInicial, saldoDeEstaCompra };
}


/* =========================================
   ENVIAR PEDIDO POR WHATSAPP
========================================= */

document.getElementById("enviarPedido")?.addEventListener("click", async () => {
    const nombre = document.getElementById("nombreCliente").value.trim();
    const telefono = document.getElementById("telefonoCliente").value.trim();
    const formaPago = document.getElementById("formaPagoCliente")?.value || "contado";
    const montoAbono = Number(document.getElementById("montoAbonoCliente")?.value || 0);
    const aviso = document.getElementById("avisoCarrito");

    if (carrito.length === 0) {
        aviso.textContent = "Tu carrito está vacío.";
        return;
    }

    if (!nombre || !telefono) {
        aviso.textContent = "Completá tu nombre y número de teléfono.";
        return;
    }

    const totalPreliminar = carrito.reduce((s, item) => s + item.precio * item.cantidad, 0);

    if (formaPago === "abono" && (!Number.isFinite(montoAbono) || montoAbono <= 0 || montoAbono >= totalPreliminar)) {
        aviso.textContent = "Ingresá un monto de abono mayor a ₡0 y menor al total (si pagás todo, elegí Pago de contado).";
        return;
    }

    for (const item of carrito) {
        const productoActual = productos.find(producto => producto.id === item.id);
        if (!productoActual || Number(productoActual.cantidad || 0) < item.cantidad) {
            aviso.textContent = `No hay suficiente existencia de ${item.nombre}.`;
            return;
        }
    }

    const botonEnviar = document.getElementById("enviarPedido");
    botonEnviar.disabled = true;
    botonEnviar.textContent = "Registrando pedido...";
    aviso.textContent = "Estamos registrando tu pedido...";

    try {
        const { total, abonoInicial, saldoDeEstaCompra } = await guardarPedidoYClienteFirebase(
            nombre,
            telefono,
            formaPago,
            montoAbono
        );

        let detallePagoTexto = "Pago de contado (100%)";
        if (formaPago === "credito") {
            detallePagoTexto = "A crédito (Saldo pendiente)";
        } else if (formaPago === "abono") {
            detallePagoTexto = `Abono inicial de ${formatoPrecio(abonoInicial)} | Saldo pendiente: ${formatoPrecio(saldoDeEstaCompra)}`;
        }

        let mensaje = `Hola, quiero realizar un pedido en Farmasi con Yessenia.\n\n`;
        mensaje += `Cliente: ${nombre}\n`;
        mensaje += `Teléfono: ${telefono}\n`;
        mensaje += `Forma de pago: ${detallePagoTexto}\n\n`;
        mensaje += `PRODUCTOS:\n`;

        carrito.forEach(item => {
            mensaje += `• ${item.nombre} (x${item.cantidad}) - ${formatoPrecio(item.precio * item.cantidad)}\n`;
        });

        mensaje += `\nTOTAL: ${formatoPrecio(total)}`;

        const numeroWhatsApp = "50670076898";
        const enlace = "https://wa.me/" + numeroWhatsApp + "?text=" + encodeURIComponent(mensaje);

        carrito = [];
        actualizarCarrito();
        if (document.getElementById("montoAbonoCliente")) {
            document.getElementById("montoAbonoCliente").value = "";
        }

        aviso.textContent = "¡Pedido registrado! Abriendo WhatsApp...";
        window.open(enlace, "_blank");

    } catch (error) {
        console.error("Error guardando pedido:", error);
        aviso.textContent = error.message || "No se pudo guardar el pedido. Intentá nuevamente.";
        alert("No se pudo registrar el pedido: " + error.message);
    } finally {
        botonEnviar.disabled = false;
        botonEnviar.textContent = "Enviar pedido por WhatsApp";
    }
});



/* =========================================
   CERRAR VENTANAS CON ESCAPE
========================================= */

document.addEventListener("keydown", (evento) => {

    if (evento.key === "Escape") {

        if (modalProducto && !modalProducto.hidden) {

            modalProducto.hidden = true;

            productoSeleccionado = null;

        } else if (carritoElemento && !carritoElemento.hidden) {

            cerrarCarrito();
        }
    }
});

/* =========================================
   INICIAR TIENDA
========================================= */

cargarProductosFirebase();

cargarCategoriasFirebase();

cargarPortadaFirebase();

actualizarCarrito();
const btnFlotante = document.getElementById("btnWhatsAppFlotante");
if (btnFlotante) {
    const telYessenia = "50670076898";
    const textoConsulta = encodeURIComponent("Hola Yessenia, tengo una consulta sobre los productos de Farmasi.");
    btnFlotante.href = "https://" + "wa.me/" + telYessenia + "?text=" + textoConsulta;
}

console.log("Farmasi con Yessenia lista.");
