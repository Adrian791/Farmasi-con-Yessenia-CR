const CDN_FIREBASE = "https://www.gstatic.com/firebasejs/13.4.0"

const { initializeApp } = await import(`${CDN_FIREBASE}/firebase-app.js`);

const {
    getFirestore,
    collection,
    addDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    runTransaction,
    doc,
    setDoc,
    getDoc
} = await import(`${CDN_FIREBASE}/firebase-firestore.js`);


// =========================================
// FIREBASE
// =========================================

const firebaseConfig = {
    apiKey: "AIzaSyByFYBoftzsvPPtnYWsh9GR_e08FJAcN2o",
    authDomain: "farmasi-con-yessenia-ac1d3.fireb" + "aseapp.com",
    projectId: "farmasi-con-yessenia-ac1d3",
    storageBucket: "farmasi-con-yessenia-ac1d3.firebasestorage.app",
    messagingSenderId: "911034880264",
    appId: "1:911034880264:web:c7f2fdc27150f57ab45cbd"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const {
    getAuth,
    signInWithEmailAndPassword,
    onAuthStateChanged,
    updatePassword,
    signOut
} = await import(`${CDN_FIREBASE}/firebase-auth.js`);

const auth = getAuth(app);


console.log("Firebase conectado correctamente");



// =========================================
// ARREGLOS
// =========================================

const categorias = [];
const productos = [];
const movimientos = [];
const clientes = [];
const historialCuentas = [];
const carritoCompra = [];

// =========================================
// FUNCIONES GENERALES
// =========================================

function obtenerElemento(id) {
    return document.getElementById(id);
}

function convertirFecha(valor) {
    if (!valor) return null;

    let fecha = null;

    if (valor instanceof Date) {
        fecha = valor;
    } else if (typeof valor.toDate === "function") {
        fecha = valor.toDate();
    } else if (typeof valor === "object" && typeof valor.seconds === "number") {
        fecha = new Date(valor.seconds * 1000);
    } else if (typeof valor === "number") {
        fecha = new Date(valor);
    } else if (typeof valor === "string") {
        const texto = valor.trim();
        const matchLatam = texto.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
        if (matchLatam) {
            const dia = Number(matchLatam[1]);
            const mes = Number(matchLatam[2]) - 1;
            const anio = Number(matchLatam[3]);
            fecha = new Date(anio, mes, dia, 12, 0, 0);
        } else {
            fecha = new Date(texto);
        }
    }

    return fecha && !Number.isNaN(fecha.getTime()) ? fecha : null;
}


function formatoColones(valor) {
    return "₡" + Number(valor || 0).toLocaleString("es-CR");
}

function escaparHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caracter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[caracter]);
}

function aplicarEstilosAdmin() {
    if (obtenerElemento("estilos-admin-ajustes")) return;

    const estilo = document.createElement("style");
    estilo.id = "estilos-admin-ajustes";
    estilo.textContent = `
        :root {
            --farmasi-blush: #fdf8fa;
            --farmasi-rosa-suave: #f7e9ef;
            --farmasi-rosa-hover: #f1dce5;
            --farmasi-rosa-borde: #ebd3de;
            --farmasi-acento: #c87d98;
            --farmasi-acento-hover: #b56985;
            --farmasi-texto: #4a3f44;
            --farmasi-texto-suave: #7a6a71;
        }

        body {
            background-color: var(--farmasi-blush);
            color: var(--farmasi-texto);
        }

        .seccion-admin {
            background-color: #ffffff;
            color: var(--farmasi-texto);
            border: 1px solid var(--farmasi-rosa-borde);
            border-radius: 12px;
            box-shadow: 0 4px 14px rgba(181, 105, 133, 0.06);
        }

        .seccion-admin h2,
        .seccion-admin h3 {
            color: #9e5470;
            font-weight: 600;
            letter-spacing: 0.2px;
        }

        .menu-admin button {
            background-color: var(--farmasi-rosa-suave);
            color: #82435b;
            border: 1px solid var(--farmasi-rosa-borde);
            padding: 8px 14px;
            min-height: 34px;
            font-size: 13px;
            font-weight: 500;
            border-radius: 8px;
            transition: all 0.2s ease;
        }

        .menu-admin button:hover {
            background-color: var(--farmasi-rosa-hover);
        }

        .menu-admin button.activo {
            background-color: var(--farmasi-acento);
            color: #ffffff;
            border-color: var(--farmasi-acento);
        }

        .seccion-admin button {
            background-color: var(--farmasi-acento);
            color: #ffffff;
            border: none;
            padding: 7px 14px;
            min-height: 33px;
            font-size: 13px;
            font-weight: 500;
            border-radius: 8px;
            cursor: pointer;
            transition: background-color 0.2s ease;
        }

        .seccion-admin button:hover {
            background-color: var(--farmasi-acento-hover);
        }

        .seccion-admin input,
        .seccion-admin select {
            background-color: #fffcfd;
            border: 1px solid var(--farmasi-rosa-borde);
            color: var(--farmasi-texto);
            border-radius: 8px;
            padding: 7px 10px;
        }

        .seccion-admin input:focus,
        .seccion-admin select:focus {
            outline: none;
            border-color: var(--farmasi-acento);
            box-shadow: 0 0 0 3px rgba(200, 125, 152, 0.15);
        }

        .tabla-admin {
            border-collapse: collapse;
            width: 100%;
            border-radius: 8px;
            overflow: hidden;
        }

        .tabla-admin th {
            background-color: #f3dfe7;
            color: #7d3e56;
            font-weight: 600;
            border-bottom: 1px solid var(--farmasi-rosa-borde);
        }

        .tabla-admin td {
            background-color: #ffffff;
            color: var(--farmasi-texto);
            border-bottom: 1px solid #f7edf1;
        }

        .tabla-admin tr:hover td {
            background-color: #fdf6f9;
        }

        .grupo-semana {
            margin: 0 0 10px;
        }

        .seccion-admin .semana-boton {
            width: 100%;
            padding: 9px 14px;
            min-height: 36px;
            text-align: left;
            border: 1px solid var(--farmasi-rosa-borde);
            border-radius: 8px;
            background: var(--farmasi-rosa-suave);
            color: #7d3e56;
            font-size: 13px;
            font-weight: 600;
            cursor: pointer;
        }

        .seccion-admin .semana-boton:hover {
            background: var(--farmasi-rosa-hover);
        }

        .contenido-semana {
            padding: 10px 0;
        }

        .semana-flecha {
            float: right;
            color: #9e5470;
        }
    `;
    document.head.appendChild(estilo);
}

// =========================================
// PRODUCTOS
// =========================================
function comprimirImagen(archivo) {
    return new Promise((resolve, reject) => {
        const lector = new FileReader();
        lector.onload = (evento) => {
            const img = new Image();
            img.onload = () => {
                const maxLado = 500;
                let ancho = img.width;
                let alto = img.height;

                if (ancho > alto && ancho > maxLado) {
                    alto = Math.round((alto * maxLado) / ancho);
                    ancho = maxLado;
                } else if (alto > maxLado) {
                    ancho = Math.round((ancho * maxLado) / alto);
                    alto = maxLado;
                }

                const canvas = document.createElement("canvas");
                canvas.width = ancho;
                canvas.height = alto;
                const ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0, ancho, alto);

                resolve(canvas.toDataURL("image/jpeg", 0.75));
            };
            img.onerror = reject;
            img.src = evento.target.result;
        };
        lector.onerror = reject;
        lector.readAsDataURL(archivo);
    });
}

let productoEditandoId = null;

async function guardarProducto() {
    const nombre = obtenerElemento("nombre")?.value.trim() || "";
    const precio = Number(obtenerElemento("precio")?.value);
    const cantidad = Number(obtenerElemento("cantidad")?.value);
    const descripcion = obtenerElemento("descripcionProducto")?.value.trim() || "";
    const archivoFoto = obtenerElemento("fotoProducto")?.files?.[0] || null;
    const categoriaId = obtenerElemento("categoriaProducto")?.value || "";
    const categoria = categorias.find(c => c.id === categoriaId);
    const botonGuardar = obtenerElemento("guardarProducto");

    if (!nombre || !categoria || !Number.isFinite(precio) ||
        precio <= 0 || !Number.isInteger(cantidad) || cantidad < 0) {
        alert("Revisá el nombre, precio, cantidad y categoría.");
        return;
    }

    if (botonGuardar) {
        botonGuardar.disabled = true;
        botonGuardar.textContent = "Guardando...";
    }

    try {
        let imagen = "";

        if (archivoFoto) {
            imagen = await comprimirImagen(archivoFoto);
        } else if (productoEditandoId) {
            const actual = productos.find(p => p.id === productoEditandoId);
            imagen = actual?.imagen || "";
        }

        if (productoEditandoId) {
            await updateDoc(doc(db, "productos", productoEditandoId), {
                nombre,
                precio,
                cantidad,
                descripcion,
                imagen,
                categoriaId,
                categoriaNombre: categoria.nombre
            });

            alert("Producto actualizado correctamente en tiempo real.");
        } else {
            await addDoc(collection(db, "productos"), {
                nombre,
                precio,
                cantidad,
                descripcion,
                imagen,
                categoriaId,
                categoriaNombre: categoria.nombre
            });

            alert("Producto guardado correctamente.");
        }

        cancelarEdicionProducto();
        await cargarProductosFirebase();
    } catch (error) {
        console.error("Error guardando producto:", error);
        alert("No se pudo guardar el producto: " + error.message);
    } finally {
        if (botonGuardar) {
            botonGuardar.disabled = false;
            botonGuardar.textContent = productoEditandoId ? "Guardar cambios" : "Guardar producto";
        }
    }
}

function editarProducto(id) {
    const producto = productos.find(p => p.id === id);
    if (!producto) return;

    productoEditandoId = id;

    obtenerElemento("nombre").value = producto.nombre || "";
    obtenerElemento("precio").value = Number(producto.precio || 0);
    obtenerElemento("cantidad").value = Number(producto.cantidad || 0);
    if (obtenerElemento("descripcionProducto")) {
        obtenerElemento("descripcionProducto").value = producto.descripcion || "";
    }
    if (obtenerElemento("categoriaProducto")) {
        obtenerElemento("categoriaProducto").value = producto.categoriaId || "";
    }
    if (obtenerElemento("fotoProducto")) {
        obtenerElemento("fotoProducto").value = "";
    }

    const vistaPrevia = obtenerElemento("vistaPreviaFoto");
    if (vistaPrevia) {
        if (producto.imagen) {
            vistaPrevia.src = producto.imagen;
            vistaPrevia.style.display = "block";
        } else {
            vistaPrevia.src = "";
            vistaPrevia.style.display = "none";
        }
    }

    const botonGuardar = obtenerElemento("guardarProducto");
    if (botonGuardar) {
        botonGuardar.textContent = "Guardar cambios";
        botonGuardar.style.backgroundColor = "#2e7d32";

        if (!obtenerElemento("cancelarEdicionProducto")) {
            const botonCancelar = document.createElement("button");
            botonCancelar.type = "button";
            botonCancelar.id = "cancelarEdicionProducto";
            botonCancelar.textContent = "Cancelar edición";
            botonCancelar.style.backgroundColor = "#6e6e6e";
            botonCancelar.style.marginLeft = "8px";
            botonCancelar.addEventListener("click", cancelarEdicionProducto);
            botonGuardar.insertAdjacentElement("afterend", botonCancelar);
        }
    }

    document.querySelector('[data-pestana="productos"]')?.click();
    obtenerElemento("seccion-productos")?.scrollIntoView({ behavior: "smooth" });
}

function cancelarEdicionProducto() {
    productoEditandoId = null;

    if (obtenerElemento("nombre")) obtenerElemento("nombre").value = "";
    if (obtenerElemento("precio")) obtenerElemento("precio").value = "";
    if (obtenerElemento("cantidad")) obtenerElemento("cantidad").value = "";
    if (obtenerElemento("descripcionProducto")) obtenerElemento("descripcionProducto").value = "";
    if (obtenerElemento("fotoProducto")) obtenerElemento("fotoProducto").value = "";

    const vistaPrevia = obtenerElemento("vistaPreviaFoto");
    if (vistaPrevia) {
        vistaPrevia.src = "";
        vistaPrevia.style.display = "none";
    }

    const botonGuardar = obtenerElemento("guardarProducto");
    if (botonGuardar) {
        botonGuardar.textContent = "Guardar producto";
        botonGuardar.style.backgroundColor = "";
    }

    obtenerElemento("cancelarEdicionProducto")?.remove();
}

function mostrarProductos() {
    const contenedor = obtenerElemento("listaProductos");
    if (!contenedor) return;

    const busqueda = (obtenerElemento("buscarProducto")?.value || "")
        .toLowerCase().trim();

    const filtrados = productos
        .filter(p =>
            (p.nombre || "").toLowerCase().includes(busqueda) ||
            (p.categoriaNombre || "").toLowerCase().includes(busqueda)
        )
        .sort((a, b) => (a.nombre || "").localeCompare(b.nombre || "", "es"));

    if (!filtrados.length) {
        contenedor.innerHTML = "<p>No hay productos para mostrar.</p>";
        return;
    }

    contenedor.innerHTML = `
        <div class="tabla-contenedor">
            <table class="tabla-admin">
                <thead>
                    <tr>
                        <th>Fotografía</th>
                        <th>Producto</th>
                        <th>Categoría</th>
                        <th>Precio</th>
                        <th>Existencias</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    ${filtrados.map(p => `
                        <tr>
                            <td>${p.imagen
                                ? `<img src="${escaparHTML(p.imagen)}" alt="${escaparHTML(p.nombre)}" style="width:55px;height:55px;object-fit:contain">`
                                : "Sin imagen"}</td>
                            <td>
                                <strong>${escaparHTML(p.nombre)}</strong>
                                ${p.descripcion ? `<div style="font-size:12px; color:#6e4c5d; margin-top:3px;">${escaparHTML(p.descripcion)}</div>` : ""}
                            </td>
                            <td>${escaparHTML(p.categoriaNombre)}</td>
                            <td>${formatoColones(p.precio)}</td>
                            <td>${Number(p.cantidad) || 0}</td>
                            <td style="white-space:nowrap;">
                                <button
                                    type="button"
                                    data-editar-producto="${escaparHTML(p.id)}"
                                    style="background-color:#9e5470; padding:6px 12px; min-height:34px; margin-right:6px;"
                                >
                                    Editar
                                </button>
                                <button
                                    type="button"
                                    data-eliminar-producto="${escaparHTML(p.id)}"
                                    style="background-color:#b03a48; padding:6px 12px; min-height:34px;"
                                >
                                    Eliminar
                                </button>
                            </td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;

    contenedor.querySelectorAll("[data-editar-producto]").forEach(boton => {
        boton.addEventListener("click", () => {
            editarProducto(boton.dataset.editarProducto);
        });
    });

    contenedor.querySelectorAll("[data-eliminar-producto]").forEach(boton => {
        boton.addEventListener("click", () => {
            eliminarProducto(boton.dataset.eliminarProducto);
        });
    });
}
async function eliminarProducto(id) {
    const producto = productos.find(p => p.id === id);
    if (!producto) return;

    if (!confirm(`¿Seguro que querés eliminar el producto "${producto.nombre}"? También desaparecerá de la tienda pública.`)) {
        return;
    }

    try {
        await deleteDoc(doc(db, "productos", id));
        await cargarProductosFirebase();
        alert("Producto eliminado correctamente.");
    } catch (error) {
        console.error("Error eliminando producto:", error);
        alert("No se pudo eliminar el producto: " + error.message);
    }
}

async function cargarProductosFirebase() {
    const consulta = await getDocs(collection(db, "productos"));
    productos.length = 0;

    consulta.forEach(documento => {
        const datos = documento.data();
        productos.push({
            id: documento.id,
            ...datos,
            imagen: datos.imagen || ""
        });
    });

    mostrarProductos();
    actualizarSelectorProductos();
    actualizarSelectorProductosCompra();

    console.log("Productos cargados:", productos.length);
}

function actualizarSelectorProductos() {
    const selector = obtenerElemento("productoMovimiento");
    if (!selector) return;

    selector.innerHTML = '<option value="">Seleccioná un producto</option>';

    productos.forEach(p => {
        const opcion = document.createElement("option");
        opcion.value = p.id;
        opcion.textContent = p.nombre || "Producto";
        selector.appendChild(opcion);
    });
}

function actualizarSelectorProductosCompra() {
    const selector = obtenerElemento("productoCompra");
    if (!selector) return;

    selector.innerHTML = '<option value="">Seleccioná un producto</option>';

    productos.forEach(p => {
        const opcion = document.createElement("option");
        opcion.value = p.id;
        opcion.textContent = `${p.nombre} | ${formatoColones(p.precio)} | Existencia: ${p.cantidad}`;
        selector.appendChild(opcion);
    });
}

// =========================================
// CATEGORÍAS
// =========================================

async function guardarCategoria() {
    const campo = obtenerElemento("nombreCategoria");
    const nombre = campo?.value.trim() || "";

    if (!nombre) {
        alert("Escribí el nombre de la categoría.");
        return;
    }

    if (categorias.some(c => (c.nombre || "").toLowerCase() === nombre.toLowerCase())) {
        alert("Esta categoría ya existe.");
        return;
    }

    try {
        await addDoc(collection(db, "categorias"), {
            nombre,
            activa: true,
            fechaCreacion: new Date()
        });

        campo.value = "";
        await cargarCategoriasFirebase();
        alert("Categoría guardada correctamente.");
    } catch (error) {
        console.error("Error guardando categoría:", error);
        alert("No se pudo guardar la categoría: " + error.message);
    }
}

async function cargarCategoriasFirebase() {
    const consulta = await getDocs(collection(db, "categorias"));
    categorias.length = 0;

    consulta.forEach(documento => {
        categorias.push({
            id: documento.id,
            ...documento.data()
        });
    });

    mostrarCategorias();
}

function mostrarCategorias() {
    const lista = obtenerElemento("listaCategoriasAdmin");
    const selector = obtenerElemento("categoriaProducto");

    if (selector) {
        selector.innerHTML = '<option value="">Seleccioná una categoría</option>';

        categorias.filter(c => c.activa !== false).forEach(c => {
            const opcion = document.createElement("option");
            opcion.value = c.id;
            opcion.textContent = c.nombre;
            selector.appendChild(opcion);
        });
    }

    if (!lista) return;

    const activas = categorias.filter(c => c.activa !== false);

    if (!activas.length) {
        lista.innerHTML = "<p>No hay categorías registradas.</p>";
        return;
    }

    lista.innerHTML = activas.map(c => `
        <div class="fila-categoria">
            <strong>${escaparHTML(c.nombre)}</strong>
            <button type="button" data-eliminar-categoria="${c.id}">Eliminar</button>
        </div>
    `).join("");

    lista.querySelectorAll("[data-eliminar-categoria]").forEach(boton => {
        boton.addEventListener("click", () => eliminarCategoria(boton.dataset.eliminarCategoria));
    });
}

async function eliminarCategoria(id) {
    const categoria = categorias.find(c => c.id === id);
    if (!categoria) return;

    try {
        const consulta = await getDocs(collection(db, "productos"));
        const asociados = consulta.docs.filter(documento => {
            const p = documento.data();
            return p.categoriaId === id || p.categoriaNombre === categoria.nombre;
        });

        if (asociados.length) {
            alert("No se puede eliminar: hay productos asociados a esta categoría.");
            return;
        }

        if (!confirm(`¿Eliminar la categoría ${categoria.nombre}?`)) return;

        await deleteDoc(doc(db, "categorias", id));
        await cargarCategoriasFirebase();
        alert("Categoría eliminada.");
    } catch (error) {
        console.error("Error eliminando categoría:", error);
        alert("No se pudo eliminar la categoría: " + error.message);
    }
}
// =========================================
// INVENTARIO Y MOVIMIENTOS
// =========================================

async function registrarMovimiento() {
    const productoId = obtenerElemento("productoMovimiento")?.value;
    const tipo = obtenerElemento("tipoMovimiento")?.value;
    const cantidad = Number(obtenerElemento("cantidadMovimiento")?.value);
    const motivo = obtenerElemento("motivoMovimiento")?.value.trim() || "";

    if (!productoId || !tipo || !Number.isInteger(cantidad) || cantidad <= 0) {
        alert("Completá el producto, tipo y cantidad correctamente.");
        return;
    }

    const producto = productos.find(p => p.id === productoId);

    if (!producto) {
        alert("No se encontró el producto.");
        return;
    }

    if (tipo === "salida" && cantidad > Number(producto.cantidad)) {
        alert("No hay existencias suficientes.");
        return;
    }

    try {
        await runTransaction(db, async transaction => {
            const referencia = doc(db, "productos", productoId);
            const documento = await transaction.get(referencia);

            if (!documento.exists()) {
                throw new Error("El producto ya no existe.");
            }

            const datos = documento.data();
            const existencia = Number(datos.cantidad) || 0;

            if (tipo === "salida" && cantidad > existencia) {
                throw new Error("No hay existencias suficientes.");
            }

            const nuevaCantidad = tipo === "entrada"
                ? existencia + cantidad
                : existencia - cantidad;

            transaction.update(referencia, {
                cantidad: nuevaCantidad
            });

            const movimientoRef = doc(collection(db, "movimientos"));

            transaction.set(movimientoRef, {
                productoId,
                productoNombre: datos.nombre,
                tipo,
                cantidad,
                motivo,
                fecha: new Date()
            });
        });

        await cargarProductosFirebase();
        await cargarMovimientosFirebase();

        obtenerElemento("cantidadMovimiento").value = "";
        if (obtenerElemento("motivoMovimiento")) {
            obtenerElemento("motivoMovimiento").value = "";
        }

        alert("Movimiento registrado correctamente.");
    } catch (error) {
        console.error("Error registrando movimiento:", error);
        alert("No se pudo registrar el movimiento: " + error.message);
    }
}

async function cargarMovimientosFirebase() {
    try {
        const consulta = await getDocs(collection(db, "movimientos"));
        movimientos.length = 0;

        consulta.forEach(documento => {
            movimientos.push({
                id: documento.id,
                ...documento.data()
            });
        });

        mostrarHistorial();
    } catch (error) {
        console.error("Error cargando movimientos:", error);
    }
}

// =========================================
// HISTORIALES POR MES
// =========================================

function obtenerClaveMes(fecha) {
    const y = fecha.getFullYear();
    const m = String(fecha.getMonth() + 1).padStart(2, "0");
    return `${y}-${m}`;
}

function formatoMesAnio(fecha) {
    if (!fecha || Number.isNaN(fecha.getTime()) || fecha.getTime() === 0) {
        return "Registros anteriores sin fecha";
    }
    const texto = fecha.toLocaleDateString("es-CR", {
        month: "long",
        year: "numeric"
    });
    return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function formatoFechaCorta(fecha) {
    if (!fecha || Number.isNaN(fecha.getTime()) || fecha.getTime() === 0) return "Sin fecha";
    return fecha.toLocaleDateString("es-CR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
    });
}

function mostrarHistorialPorMeses(contenedor, registros, tipo) {
    if (!contenedor) return;

    if (!Array.isArray(registros) || !registros.length) {
        contenedor.innerHTML = "<p>No hay registros de historial para mostrar.</p>";
        return;
    }

    const grupos = new Map();

    registros.forEach(registro => {
        const fechaRaw = registro.fecha || registro.fechaCreacion || registro.fechaRegistro || registro.createdAt;
        let fecha = null;

        if (fechaRaw && typeof fechaRaw.toDate === "function") {
            fecha = fechaRaw.toDate();
        } else if (fechaRaw instanceof Date) {
            fecha = fechaRaw;
        } else if (fechaRaw) {
            const parsed = new Date(fechaRaw);
            if (!Number.isNaN(parsed.getTime())) fecha = parsed;
        }

        let clave;
        let inicioMes;

        if (fecha && !Number.isNaN(fecha.getTime())) {
            clave = obtenerClaveMes(fecha);
            inicioMes = new Date(fecha.getFullYear(), fecha.getMonth(), 1, 0, 0, 0, 0);
        } else {
            clave = "sin-fecha";
            inicioMes = new Date(0);
        }

        if (!grupos.has(clave)) {
            grupos.set(clave, {
                clave,
                inicioMes,
                registros: []
            });
        }

        grupos.get(clave).registros.push({
            ...registro,
            fechaConvertida: fecha || new Date(0)
        });
    });

    const meses = Array.from(grupos.values())
        .sort((a, b) => b.inicioMes - a.inicioMes);

    contenedor.innerHTML = meses.map((mes, indice) => {
        const identificador = `${tipo}-${mes.clave}`;
        const tituloMes = `${formatoMesAnio(mes.inicioMes)} (${mes.registros.length})`;

        return `
            <div class="grupo-mes">
                <button
                    type="button"
                    class="mes-boton"
                    data-toggle-mes="${identificador}"
                    aria-expanded="${indice === 0 ? "true" : "false"}">
                    ${tituloMes}
                    <span class="mes-flecha">${indice === 0 ? "▲" : "▼"}</span>
                </button>

                <div
                    class="contenido-mes"
                    id="${identificador}"
                    style="display:${indice === 0 ? "block" : "none"}">
                    ${tipo === "movimientos"
                        ? generarTablaMovimientos(mes.registros)
                        : generarTablaCuentas(mes.registros)}
                </div>
            </div>
        `;
    }).join("");

    contenedor.querySelectorAll("[data-toggle-mes]").forEach(boton => {
        boton.addEventListener("click", () => {
            const id = boton.dataset.toggleMes;
            const contenido = obtenerElemento(id);
            if (!contenido) return;

            const abierto = contenido.style.display !== "none";
            contenido.style.display = abierto ? "none" : "block";
            boton.setAttribute("aria-expanded", String(!abierto));

            const flecha = boton.querySelector(".mes-flecha");
            if (flecha) {
                flecha.textContent = abierto ? "▼" : "▲";
            }
        });
    });

    contenedor.querySelectorAll("[data-eliminar-movimiento]").forEach(boton => {
        boton.addEventListener("click", async () => {
            if (!confirm("¿Seguro que querés eliminar este registro del historial de inventario?")) return;
            try {
                await deleteDoc(doc(db, "movimientos", boton.dataset.eliminarMovimiento));
                await cargarMovimientosFirebase();
                alert("Registro eliminado correctamente.");
            } catch (error) {
                alert("No se pudo eliminar: " + error.message);
            }
        });
    });

    contenedor.querySelectorAll("[data-eliminar-cuenta]").forEach(boton => {
        boton.addEventListener("click", async () => {
            if (!confirm("¿Seguro que querés eliminar este movimiento del historial de clientes?")) return;
            try {
                const coleccion = boton.dataset.coleccionCuenta;
                await deleteDoc(doc(db, coleccion, boton.dataset.eliminarCuenta));
                await cargarHistorialCuentasFirebase();
                alert("Registro eliminado correctamente.");
            } catch (error) {
                alert("No se pudo eliminar: " + error.message);
            }
        });
    });
}

// =========================================
// TABLA DE MOVIMIENTOS
// =========================================

function generarTablaMovimientos(registros) {
    const ordenados = [...registros].sort(
        (a, b) => b.fechaConvertida - a.fechaConvertida
    );

    return `
        <div class="tabla-contenedor">
            <table class="tabla-admin">
                <thead>
                    <tr>
                        <th>Fecha</th>
                        <th>Producto</th>
                        <th>Movimiento</th>
                        <th>Cantidad</th>
                        <th>Motivo</th>
                        <th>Acción</th>
                    </tr>
                </thead>
                <tbody>
                    ${ordenados.map(m => `
                        <tr>
                            <td>${formatoFechaCorta(m.fechaConvertida)}</td>
                            <td>${escaparHTML(m.productoNombre || "Producto")}</td>
                            <td>${escaparHTML(m.tipo || "")}</td>
                            <td>${Number(m.cantidad) || 0}</td>
                            <td>${escaparHTML(m.motivo || "—")}</td>
                            <td>
                                <button
                                    type="button"
                                    data-eliminar-movimiento="${escaparHTML(m.id)}"
                                    style="background-color:#b03a48; padding:5px 10px; min-height:30px; font-size:12px;">
                                    Eliminar
                                </button>
                            </td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;
}

function mostrarHistorial() {
    const contenedor =
        obtenerElemento("historialMovimientos") ||
        obtenerElemento("historialInventario") ||
        obtenerElemento("listaMovimientos");

    mostrarHistorialPorMeses(
        contenedor,
        movimientos,
        "movimientos"
    );
}
document.querySelector('[data-pestana="historiales"]')?.addEventListener("click", async () => {
    const secClientes = obtenerElemento("seccion-historial-clientes");
    const secInventario = obtenerElemento("seccion-historial-inventario");
    if (secClientes) secClientes.classList.add("activa");
    if (secInventario) secInventario.classList.add("activa");
    await cargarMovimientosFirebase();
});

// Recargar movimientos automáticamente al entrar a la pestaña Historiales
document.querySelector('[data-pestana="historiales"]')?.addEventListener("click", () => {
    cargarMovimientosFirebase();
});

// =========================================
// CLIENTES
// =========================================

async function guardarCliente() {
    const nombre = obtenerElemento("nombreCliente")?.value.trim() || "";
    const telefono = obtenerElemento("telefonoCliente")?.value.trim() || "";

    if (!nombre || !telefono) {
        alert("Ingresá el nombre y teléfono del cliente.");
        return;
    }

    try {
        const referencia = await addDoc(collection(db, "clientes"), {
            nombre,
            telefono,
            totalCompras: 0,
            totalAbonos: 0,
            saldo: 0,
            estado: "Al día",
            fechaRegistro: new Date()
        });

        clientes.push({
            id: referencia.id,
            nombre,
            telefono,
            totalCompras: 0,
            totalAbonos: 0,
            saldo: 0,
            estado: "Al día"
        });

        mostrarClientes();
        actualizarSelectorClientes();

        obtenerElemento("nombreCliente").value = "";
        obtenerElemento("telefonoCliente").value = "";

        alert("Cliente registrado correctamente.");
    } catch (error) {
        console.error("Error guardando cliente:", error);
        alert("No se pudo guardar el cliente: " + error.message);
    }
}

async function cargarClientesFirebase() {
    const consulta = await getDocs(collection(db, "clientes"));
    clientes.length = 0;

    consulta.forEach(documento => {
        clientes.push({
            id: documento.id,
            ...documento.data()
        });
    });

    mostrarClientes();
    actualizarSelectorClientes();

    console.log("Clientes cargados:", clientes.length);
}

 let clienteEnEdicionId = null;


function obtenerProductosPorCliente(cliente) {
    if (cliente.productosComprados !== undefined && cliente.productosComprados !== null) {
        return cliente.productosComprados;
    }

    const listaCompras = typeof compras !== "undefined" ? compras : (typeof historialCuentas !== "undefined" ? historialCuentas : []);
    const comprasCliente = listaCompras.filter(comp => comp.clienteId === cliente.id && Array.isArray(comp.productos));

    if (!comprasCliente.length) return "Sin compras";

    const resumen = {};
    comprasCliente.forEach(comp => {
        comp.productos.forEach(p => {
            const nombre = p.nombre || "Producto";
            const cant = Number(p.cantidad) || 1;
            resumen[nombre] = (resumen[nombre] || 0) + cant;
        });
    });

    return Object.entries(resumen)
        .map(([nombre, cant]) => `${cant}x ${nombre}`)
        .join(", ");
}

function mostrarClientes() {
    const contenedor = obtenerElemento("listaClientes");
    if (!contenedor) return;

    const busqueda = (
        obtenerElemento("buscarCliente")?.value || ""
    ).toLowerCase().trim();

    const filtrados = clientes.filter(c =>
        (c.nombre || "").toLowerCase().includes(busqueda) ||
        (c.telefono || "").toLowerCase().includes(busqueda)
    );

    if (!filtrados.length) {
        contenedor.innerHTML = "<p>No hay clientes para mostrar.</p>";
        return;
    }

    contenedor.innerHTML = `
        <div class="tabla-contenedor">
            <table class="tabla-admin">
                <thead>
                    <tr>
                        <th>Cliente</th>
                        <th>Teléfono</th>
                        <th>Productos comprados</th>
                        <th>Compras</th>
                        <th>Abonos</th>
                        <th>Saldo pendiente</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    ${filtrados.map(c => {
                        const productosTexto = obtenerProductosPorCliente(c);

                        if (c.id === clienteEnEdicionId) {
                            return `
                                <tr>
                                    <td><input type="text" id="edit-nombre-${escaparHTML(c.id)}" value="${escaparHTML(c.nombre)}" style="width:100%; min-width:110px;"></td>
                                    <td><input type="text" id="edit-telefono-${escaparHTML(c.id)}" value="${escaparHTML(c.telefono)}" style="width:100%; min-width:95px;"></td>
                                    <td><input type="text" id="edit-productos-${escaparHTML(c.id)}" value="${escaparHTML(productosTexto)}" style="width:100%; min-width:150px;"></td>
                                    <td><input type="number" id="edit-compras-${escaparHTML(c.id)}" value="${Number(c.totalCompras) || 0}" style="width:90px;"></td>
                                    <td><input type="number" id="edit-abonos-${escaparHTML(c.id)}" value="${Number(c.totalAbonos) || 0}" style="width:90px;"></td>
                                    <td><input type="number" id="edit-saldo-${escaparHTML(c.id)}" value="${Number(c.saldo) || 0}" style="width:90px;"></td>
                                    <td><input type="text" id="edit-estado-${escaparHTML(c.id)}" value="${escaparHTML(c.estado || "Al día")}" style="width:100px;"></td>
                                    <td style="display:flex; gap:6px;">
                                        <button
                                            type="button"
                                            data-guardar-cliente="${escaparHTML(c.id)}"
                                            style="background-color:#2f855a; padding:6px 12px; min-height:34px;"
                                        >
                                            Guardar
                                        </button>
                                        <button
                                            type="button"
                                            data-cancelar-cliente
                                            style="background-color:#718096; padding:6px 12px; min-height:34px;"
                                        >
                                            Cancelar
                                        </button>
                                    </td>
                                </tr>
                            `;
                        }

                        return `
                            <tr>
                                <td>${escaparHTML(c.nombre)}</td>
                                <td>${escaparHTML(c.telefono)}</td>
                                <td style="font-size:0.85rem; max-width:220px;">${escaparHTML(productosTexto)}</td>
                                <td>${formatoColones(c.totalCompras)}</td>
                                <td>${formatoColones(c.totalAbonos)}</td>
                                <td>${formatoColones(c.saldo)}</td>
                                <td>${escaparHTML(c.estado || "Al día")}</td>
                                <td style="display:flex; gap:6px;">
                                    <button
                                        type="button"
                                        data-editar-cliente="${escaparHTML(c.id)}"
                                        style="background-color:#2b6cb0; padding:6px 12px; min-height:34px;"
                                    >
                                        Editar
                                    </button>
                                    <button
                                        type="button"
                                        data-eliminar-cliente="${escaparHTML(c.id)}"
                                        style="background-color:#b03a48; padding:6px 12px; min-height:34px;"
                                    >
                                        Eliminar
                                    </button>
                                </td>
                            </tr>
                        `;
                    }).join("")}
                </tbody>
            </table>
        </div>
    `;

    contenedor.querySelectorAll("[data-editar-cliente]").forEach(boton => {
        boton.addEventListener("click", () => {
            clienteEnEdicionId = boton.dataset.editarCliente;
            mostrarClientes();
        });
    });

    contenedor.querySelectorAll("[data-cancelar-cliente]").forEach(boton => {
        boton.addEventListener("click", () => {
            clienteEnEdicionId = null;
            mostrarClientes();
        });
    });

    contenedor.querySelectorAll("[data-guardar-cliente]").forEach(boton => {
        boton.addEventListener("click", () => {
            guardarEdicionCliente(boton.dataset.guardarCliente);
        });
    });

    contenedor.querySelectorAll("[data-eliminar-cliente]").forEach(boton => {
        boton.addEventListener("click", () => {
            eliminarCliente(boton.dataset.eliminarCliente);
        });
    });
}



async function guardarEdicionCliente(id) {
    const nombre = obtenerElemento(`edit-nombre-${id}`)?.value.trim() || "";
    const telefono = obtenerElemento(`edit-telefono-${id}`)?.value.trim() || "";
    const productosComprados = obtenerElemento(`edit-productos-${id}`)?.value.trim() || "Sin compras";
    const totalCompras = Number(obtenerElemento(`edit-compras-${id}`)?.value) || 0;
    const totalAbonos = Number(obtenerElemento(`edit-abonos-${id}`)?.value) || 0;
    const saldo = Number(obtenerElemento(`edit-saldo-${id}`)?.value) || 0;
    const estado = obtenerElemento(`edit-estado-${id}`)?.value.trim() || "Al día";

    if (!nombre || !telefono) {
        alert("El nombre y el teléfono son obligatorios.");
        return;
    }

    try {
        const datosActualizados = {
            nombre,
            telefono,
            productosComprados,
            totalCompras,
            totalAbonos,
            saldo,
            estado
        };

        await updateDoc(doc(db, "clientes", id), datosActualizados);

        const index = clientes.findIndex(c => c.id === id);
        if (index !== -1) {
            clientes[index] = { ...clientes[index], ...datosActualizados };
        }

        clienteEnEdicionId = null;
        mostrarClientes();
        actualizarSelectorClientes();
        alert("Cliente actualizado correctamente.");
    } catch (error) {
        console.error("Error editando cliente:", error);
        alert("No se pudo actualizar el cliente: " + error.message);
    }
}



async function eliminarCliente(id) {
    const cliente = clientes.find(c => c.id === id);
    if (!cliente) return;

    const saldoPendiente = Number(cliente.saldo) || 0;
    const avisoSaldo = saldoPendiente > 0
        ? `\n\n⚠️ ATENCIÓN: Este cliente tiene un saldo pendiente de ${formatoColones(saldoPendiente)}.`
        : "";

    if (!confirm(`¿Seguro que querés eliminar al cliente "${cliente.nombre}"?${avisoSaldo}`)) {
        return;
    }

    try {
        await deleteDoc(doc(db, "clientes", id));
        await cargarClientesFirebase();
        alert("Cliente eliminado correctamente.");
    } catch (error) {
        console.error("Error eliminando cliente:", error);
        alert("No se pudo eliminar el cliente: " + error.message);
    }
}
async function editarCliente(id) {
    const cliente = clientes.find(c => c.id === id);
    if (!cliente) return;

    const nuevoNombre = prompt("Nombre del cliente:", cliente.nombre || "");
    if (nuevoNombre === null) return;

    const nuevoTelefono = prompt("Teléfono del cliente:", cliente.telefono || "");
    if (nuevoTelefono === null) return;

    try {
        await updateDoc(doc(db, "clientes", id), {
            nombre: nuevoNombre.trim(),
            telefono: nuevoTelefono.trim()
        });
        await cargarClientesFirebase();
        alert("Cliente actualizado correctamente.");
    } catch (error) {
        console.error("Error editando cliente:", error);
        alert("No se pudo actualizar el cliente: " + error.message);
    }
}



function actualizarSelectorClientes() {
    const selectores = [
        obtenerElemento("clienteCompra"),
        obtenerElemento("clienteAbono")
    ];

    selectores.forEach(selector => {
        if (!selector) return;
        selector.innerHTML = '<option value="">Seleccioná un cliente</option>';

        clientes.forEach(c => {
            const opcion = document.createElement("option");
            opcion.value = c.id;
            opcion.textContent = selector.id === "clienteAbono"
                ? `${c.nombre} (Saldo: ${formatoColones(c.saldo)})`
                : c.nombre;
            selector.appendChild(opcion);
        });
    });
}

// =========================================
// COMPRAS Y CARRITO
// =========================================

function agregarProductoCompra() {
    const productoId = obtenerElemento("productoCompra")?.value;
    const cantidad = Number(obtenerElemento("cantidadCompra")?.value);

    if (!productoId || !Number.isInteger(cantidad) || cantidad <= 0) {
        alert("Seleccioná un producto e ingresá una cantidad válida.");
        return;
    }

    const producto = productos.find(p => p.id === productoId);

    if (!producto) {
        alert("No se encontró el producto.");
        return;
    }

    const existente = carritoCompra.find(p => p.productoId === productoId);
    const cantidadActual = existente ? existente.cantidad : 0;

    if (cantidadActual + cantidad > Number(producto.cantidad)) {
        alert("No hay suficientes existencias.");
        return;
    }

    if (existente) {
        existente.cantidad += cantidad;
    } else {
        carritoCompra.push({
            productoId: producto.id,
            nombre: producto.nombre,
            precio: Number(producto.precio),
            cantidad
        });
    }

    mostrarCarritoCompra();

    obtenerElemento("cantidadCompra").value = "";
    obtenerElemento("productoCompra").value = "";
}

function mostrarCarritoCompra() {
    const contenedor = obtenerElemento("carritoCompra");
    if (!contenedor) return;

    if (!carritoCompra.length) {
        contenedor.innerHTML = "<p>No hay productos agregados.</p>";
        return;
    }

    const total = carritoCompra.reduce(
        (suma, p) => suma + p.precio * p.cantidad,
        0
    );

    contenedor.innerHTML = `
        <div class="tabla-contenedor">
            <table class="tabla-admin">
                <thead>
                    <tr>
                        <th>Producto</th>
                        <th>Precio</th>
                        <th>Cantidad</th>
                        <th>Subtotal</th>
                        <th>Acción</th>
                    </tr>
                </thead>
                <tbody>
                    ${carritoCompra.map((p, indice) => `
                        <tr>
                            <td>${escaparHTML(p.nombre)}</td>
                            <td>${formatoColones(p.precio)}</td>
                            <td>${p.cantidad}</td>
                            <td>${formatoColones(p.precio * p.cantidad)}</td>
                            <td>
                                <button
                                    type="button"
                                    data-quitar-carrito="${indice}">
                                    Quitar
                                </button>
                            </td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
        <h3>Total: ${formatoColones(total)}</h3>
    `;

    contenedor.querySelectorAll("[data-quitar-carrito]").forEach(boton => {
        boton.addEventListener("click", () => {
            carritoCompra.splice(Number(boton.dataset.quitarCarrito), 1);
            mostrarCarritoCompra();
        });
    });
}

async function registrarCompra() {
    const clienteId = obtenerElemento("clienteCompra")?.value;
    const abonoInicial = Number(obtenerElemento("abonoInicialCompra")?.value || 0);

    if (!clienteId) {
        alert("Seleccioná un cliente.");
        return;
    }

    if (!carritoCompra.length) {
        alert("Agregá productos a la compra.");
        return;
    }

    if (!Number.isFinite(abonoInicial) || abonoInicial < 0) {
        alert("Ingresá un monto de abono válido (0 o mayor).");
        return;
    }

    const cliente = clientes.find(c => c.id === clienteId);

    if (!cliente) {
        alert("No se encontró el cliente.");
        return;
    }

    const productosCompra = carritoCompra.map(p => ({ ...p }));

    const total = productosCompra.reduce(
        (suma, p) => suma + p.precio * p.cantidad,
        0
    );

    if (abonoInicial > total) {
        alert(`El abono inicial (${formatoColones(abonoInicial)}) no puede ser mayor al total de la compra (${formatoColones(total)}).`);
        return;
    }

    const saldoDeEstaCompra = total - abonoInicial;
    const tipoVenta = saldoDeEstaCompra > 0 ? "credito" : "contado";

    try {
        await runTransaction(db, async transaction => {
            const referenciaCliente = doc(db, "clientes", clienteId);
            const documentoCliente = await transaction.get(referenciaCliente);

            if (!documentoCliente.exists()) {
                throw new Error("El cliente ya no existe.");
            }

            const referenciasProductos = productosCompra.map(p =>
                doc(db, "productos", p.productoId)
            );

            const documentosProductos = [];

            for (const referencia of referenciasProductos) {
                documentosProductos.push(await transaction.get(referencia));
            }

            documentosProductos.forEach((documento, indice) => {
                if (!documento.exists()) {
                    throw new Error("Uno de los productos ya no existe.");
                }

                const datos = documento.data();
                const cantidad = productosCompra[indice].cantidad;
                const existencia = Number(datos.cantidad) || 0;

                if (cantidad > existencia) {
                    throw new Error(
                        `Existencias insuficientes para ${datos.nombre}.`
                    );
                }
            });

            const datosCliente = documentoCliente.data();
            const saldoAnterior = Number(datosCliente.saldo) || 0;
            const comprasAnteriores = Number(datosCliente.totalCompras) || 0;
            const abonosAnteriores = Number(datosCliente.totalAbonos) || 0;

            productosCompra.forEach((p, indice) => {
                const datosProducto = documentosProductos[indice].data();
                const referenciaProducto = referenciasProductos[indice];

                transaction.update(referenciaProducto, {
                    cantidad: (Number(datosProducto.cantidad) || 0) - p.cantidad
                });

                const movimientoRef = doc(collection(db, "movimientos"));

                transaction.set(movimientoRef, {
                    productoId: p.productoId,
                    productoNombre: datosProducto.nombre,
                    tipo: "salida",
                    cantidad: p.cantidad,
                    motivo: "Venta a cliente",
                    fecha: new Date()
                });
            });

            const compraRef = doc(collection(db, "compras"));

            transaction.set(compraRef, {
                clienteId,
                clienteNombre: datosCliente.nombre,
                productos: productosCompra.map(p => ({
                    productoId: p.productoId,
                    nombre: p.nombre,
                    precio: p.precio,
                    cantidad: p.cantidad,
                    subtotal: p.precio * p.cantidad
                })),
                total,
                abonoInicial,
                saldoPendiente: saldoDeEstaCompra,
                tipo: tipoVenta,
                fecha: new Date()
            });

            const nuevoSaldo = saldoAnterior + saldoDeEstaCompra;

            transaction.update(referenciaCliente, {
                totalCompras: comprasAnteriores + total,
                totalAbonos: abonosAnteriores + abonoInicial,
                saldo: nuevoSaldo,
                estado: nuevoSaldo > 0 ? "Pendiente" : "Al día"
            });
        });

        carritoCompra.length = 0;
        mostrarCarritoCompra();
        if (obtenerElemento("abonoInicialCompra")) {
            obtenerElemento("abonoInicialCompra").value = "0";
        }

        await cargarProductosFirebase();
        await cargarMovimientosFirebase();
        await cargarClientesFirebase();
        await cargarHistorialCuentasFirebase();

        alert("Compra registrada correctamente.");
    } catch (error) {
        console.error("Error registrando compra:", error);
        alert("No se pudo registrar la compra: " + error.message);
    }
}

// =========================================
// ABONOS DE CLIENTES
// =========================================

async function registrarAbono() {
    const clienteId = obtenerElemento("clienteAbono")?.value;
    const monto = Number(obtenerElemento("montoAbono")?.value);
    const descripcion = obtenerElemento("descripcionAbono")?.value.trim() || "";

    if (!clienteId || !Number.isFinite(monto) || monto <= 0) {
        alert("Seleccioná un cliente e ingresá un monto válido.");
        return;
    }

    const cliente = clientes.find(c => c.id === clienteId);

    if (!cliente) {
        alert("No se encontró el cliente.");
        return;
    }

    if (monto > Number(cliente.saldo || 0)) {
        alert("El abono no puede ser mayor al saldo pendiente.");
        return;
    }

    try {
        await runTransaction(db, async transaction => {
            const referenciaCliente = doc(db, "clientes", clienteId);
            const documento = await transaction.get(referenciaCliente);

            if (!documento.exists()) {
                throw new Error("El cliente ya no existe.");
            }

            const datos = documento.data();
            const saldoActual = Number(datos.saldo) || 0;

            if (monto > saldoActual) {
                throw new Error("El abono supera el saldo pendiente actual.");
            }

            const nuevoSaldo = Math.max(0, saldoActual - monto);
            const totalAbonos = (Number(datos.totalAbonos) || 0) + monto;

            transaction.update(referenciaCliente, {
                saldo: nuevoSaldo,
                totalAbonos,
                estado: nuevoSaldo === 0 ? "Cancelado" : "Pendiente"
            });

            const abonoRef = doc(collection(db, "abonos"));

            transaction.set(abonoRef, {
                clienteId,
                clienteNombre: datos.nombre,
                monto,
                descripcion,
                fecha: new Date()
            });
        });

        obtenerElemento("montoAbono").value = "";

        if (obtenerElemento("descripcionAbono")) {
            obtenerElemento("descripcionAbono").value = "";
        }

        await cargarClientesFirebase();
        await cargarHistorialCuentasFirebase();

        alert("Abono registrado correctamente.");
    } catch (error) {
        console.error("Error registrando abono:", error);
        alert("No se pudo registrar el abono: " + error.message);
    }
}

// =========================================
// HISTORIAL DE CUENTAS
// =========================================

async function cargarHistorialCuentasFirebase() {
    try {
        const [consultaCompras, consultaAbonos] = await Promise.all([
            getDocs(collection(db, "compras")),
            getDocs(collection(db, "abonos"))
        ]);

        historialCuentas.length = 0;

        consultaCompras.forEach(documento => {
            const datos = documento.data();

            historialCuentas.push({
                id: documento.id,
                tipo: "Compra",
                clienteId: datos.clienteId || "",
                clienteNombre: datos.clienteNombre || "Cliente",
                total: Number(datos.total) || 0,
                fecha: datos.fecha || null,
                productos: datos.productos || []
            });
        });

        consultaAbonos.forEach(documento => {
            const datos = documento.data();

            historialCuentas.push({
                id: documento.id,
                tipo: "Abono",
                clienteId: datos.clienteId || "",
                clienteNombre: datos.clienteNombre || "Cliente",
                total: Number(datos.monto) || 0,
                fecha: datos.fecha || null,
                descripcion: datos.descripcion || ""
            });
        });

        console.log("Compras encontradas:", consultaCompras.size);
        console.log("Abonos encontrados:", consultaAbonos.size);
        console.log("Registros de historial:", historialCuentas.length);

        mostrarHistorialCuentas();
    } catch (error) {
        console.error("Error cargando historial de cuentas:", error);

        const contenedor = obtenerElemento("historialClientes");
console.log("Historial de cuentas:", historialCuentas);
        if (contenedor) {
            contenedor.innerHTML =
                "<p>No se pudo cargar el historial de cuentas.</p>";
        }
    }
}

function generarTablaCuentas(registros) {
    const ordenados = [...registros].sort(
        (a, b) => b.fechaConvertida - a.fechaConvertida
    );

    return `
        <div class="tabla-contenedor">
            <table class="tabla-admin">
                <thead>
                    <tr>
                        <th>Fecha</th>
                        <th>Cliente</th>
                        <th>Movimiento</th>
                        <th>Detalle</th>
                        <th>Monto</th>
                        <th>Acción</th>
                    </tr>
                </thead>
                <tbody>
                    ${ordenados.map(r => `
                        <tr>
                            <td>${formatoFechaCorta(r.fechaConvertida)}</td>
                            <td>${escaparHTML(r.clienteNombre)}</td>
                            <td>${escaparHTML(r.tipo)}</td>
                            <td>${r.tipo === "Compra"
                                ? escaparHTML(
                                    (r.productos || [])
                                        .map(p => `${p.nombre} x${p.cantidad}`)
                                        .join(", ")
                                )
                                : escaparHTML(r.descripcion || "Abono recibido")}</td>
                            <td>${formatoColones(r.total)}</td>
                            <td>
                                <button
                                    type="button"
                                    data-eliminar-cuenta="${escaparHTML(r.id)}"
                                    data-coleccion-cuenta="${r.tipo === "Compra" ? "compras" : "abonos"}"
                                    style="background-color:#b03a48; padding:5px 10px; min-height:30px; font-size:12px;">
                                    Eliminar
                                </button>
                            </td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;
}

  
function mostrarHistorialCuentas() {
    const contenedor = obtenerElemento("historialClientes");

    if (!contenedor) {
        console.error("No se encontró historialClientes");
        return;
    }

       mostrarHistorialPorMeses(
        contenedor,
        historialCuentas,
        "cuentas"
    );
}

    

// =========================================
// PEDIDOS DE LA TIENDA PÚBLICA
// =========================================

async function cargarPedidosFirebase() {
    const contenedor = obtenerElemento("listaPedidos");
    if (!contenedor) return;

    try {
        const consulta = await getDocs(collection(db, "pedidos"));

        const pedidos = consulta.docs.map(documento => ({
            id: documento.id,
            ...documento.data()
        }));

        pedidos.sort((a, b) => {
            const fechaA = convertirFecha(a.fecha)?.getTime() || 0;
            const fechaB = convertirFecha(b.fecha)?.getTime() || 0;
            return fechaB - fechaA;
        });

        if (!pedidos.length) {
            contenedor.innerHTML = "<p>No hay pedidos registrados.</p>";
            return;
        }

        contenedor.innerHTML = `
            <div class="tabla-contenedor">
                <table class="tabla-admin">
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Cliente</th>
                            <th>Teléfono</th>
                            <th>Productos</th>
                            <th>Total</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${pedidos.map(p => {
                            const fecha = convertirFecha(p.fecha);
                            const detalle = (p.productos || [])
                                .map(producto =>
                                    `${escaparHTML(producto.nombre)} x${Number(producto.cantidad) || 0}`
                                ).join("<br>");

                            return `
                                <tr>
                                    <td>${fecha ? formatoFechaCorta(fecha) : "—"}</td>
                                    <td>${escaparHTML(p.cliente || "Cliente")}</td>
                                    <td>${escaparHTML(p.telefono || "—")}</td>
                                    <td>${detalle || "—"}</td>
                                    <td>${formatoColones(p.total)}</td>
                                    <td>${escaparHTML(p.estado || "Pendiente")}</td>
                                    <td style="white-space:nowrap;">
                                        ${p.estado === "Pendiente" || !p.estado ? `
                                            <button type="button"
                                                data-confirmar-pedido="${p.id}"
                                                style="margin-right:4px;">
                                                Confirmar
                                            </button>
                                            <button type="button"
                                                data-cancelar-pedido="${p.id}"
                                                style="background-color:#718096; margin-right:4px;">
                                                Cancelar
                                            </button>
                                        ` : ""}
                                        <button type="button"
                                            data-eliminar-pedido="${p.id}"
                                            style="background-color:#b03a48;">
                                            Eliminar
                                        </button>
                                    </td>
                                </tr>
                            `;
                        }).join("")}
                    </tbody>
                </table>
            </div>
        `;

        contenedor.querySelectorAll("[data-confirmar-pedido]").forEach(boton => {
            boton.addEventListener("click", () => {
                confirmarPedido(boton.dataset.confirmarPedido);
            });
        });

        contenedor.querySelectorAll("[data-cancelar-pedido]").forEach(boton => {
            boton.addEventListener("click", () => {
                cancelarPedido(boton.dataset.cancelarPedido);
            });
        });

        contenedor.querySelectorAll("[data-eliminar-pedido]").forEach(boton => {
            boton.addEventListener("click", async () => {
                if (!confirm("¿Seguro que querés eliminar este pedido definitivamente?")) return;
                try {
                    await deleteDoc(doc(db, "pedidos", boton.dataset.eliminarPedido));
                    await cargarPedidosFirebase();
                } catch (error) {
                    alert("No se pudo eliminar el pedido: " + error.message);
                }
            });
        });

    } catch (error) {
        console.error("Error cargando pedidos:", error);
        contenedor.innerHTML = "<p>No se pudieron cargar los pedidos.</p>";
    }
}


// =========================================
// CONFIRMAR PEDIDO
// =========================================

async function confirmarPedido(pedidoId) {
    if (!confirm("¿Confirmar este pedido y registrar la venta?")) return;

    try {
        await runTransaction(db, async transaction => {
            const referenciaPedido = doc(db, "pedidos", pedidoId);
            const documentoPedido = await transaction.get(referenciaPedido);

            if (!documentoPedido.exists()) {
                throw new Error("El pedido no existe.");
            }

            const pedido = documentoPedido.data();

            if (pedido.estado && pedido.estado !== "Pendiente") {
                throw new Error("Este pedido ya fue procesado.");
            }

            const telefono = String(pedido.telefono || "").replace(/\D/g, "").slice(-8);

            if (!telefono) {
                throw new Error("El pedido no tiene un teléfono válido.");
            }

            let referenciaCliente;
            let datosCliente;
            let clienteYaExiste = false;

            if (pedido.clienteId) {
                referenciaCliente = doc(db, "clientes", pedido.clienteId);
                const documentoCliente = await transaction.get(referenciaCliente);
                if (documentoCliente.exists()) {
                    datosCliente = documentoCliente.data();
                    clienteYaExiste = true;
                }
            }

            if (!clienteYaExiste) {
                const consultaClientes = await getDocs(collection(db, "clientes"));
                const clienteEncontrado = consultaClientes.docs.find(documento => {
                    const numero = String(documento.data().telefono || "")
                        .replace(/\D/g, "").slice(-8);
                    return numero && numero === telefono;
                });

                if (clienteEncontrado) {
                    referenciaCliente = doc(db, "clientes", clienteEncontrado.id);
                    const documentoCliente = await transaction.get(referenciaCliente);
                    if (documentoCliente.exists()) {
                        datosCliente = documentoCliente.data();
                        clienteYaExiste = true;
                    }
                }
            }

            if (!clienteYaExiste) {
                referenciaCliente = doc(collection(db, "clientes"));
                datosCliente = {
                    nombre: pedido.cliente || "Cliente",
                    telefono: pedido.telefono,
                    totalCompras: 0,
                    totalAbonos: 0,
                    saldo: 0,
                    estado: "Al día",
                    fechaRegistro: new Date()
                };
            }

            const productosPedido = pedido.productos || [];

            if (!productosPedido.length) {
                throw new Error("El pedido no contiene productos.");
            }

            const referenciasProductos = productosPedido.map(producto =>
                doc(db, "productos", producto.productoId || producto.id)
            );

            const documentosProductos = [];

            for (const referencia of referenciasProductos) {
                documentosProductos.push(await transaction.get(referencia));
            }

            documentosProductos.forEach((documento, indice) => {
                if (!documento.exists()) {
                    throw new Error("Uno de los productos del pedido ya no existe.");
                }

                const datos = documento.data();
                const cantidad = Number(productosPedido[indice].cantidad) || 0;
                const existencia = Number(datos.cantidad) || 0;

                if (cantidad <= 0 || cantidad > existencia) {
                    throw new Error(
                        `Existencias insuficientes para ${datos.nombre}.`
                    );
                }
            });

            const total = Number(pedido.total) || 0;
            const abonoInicial = Number(pedido.abonoInicial) || 0;
            const saldoDeEstaCompra = Math.max(0, total - abonoInicial);
            const tipoVenta = saldoDeEstaCompra > 0 ? "credito" : "contado";

            if (total <= 0) {
                throw new Error("El total del pedido no es válido.");
            }

            // A partir de aquí se realizan las escrituras.

            if (!clienteYaExiste) {
                transaction.set(referenciaCliente, datosCliente);
            }

            productosPedido.forEach((producto, indice) => {
                const datosProducto = documentosProductos[indice].data();
                const referenciaProducto = referenciasProductos[indice];
                const cantidad = Number(producto.cantidad);

                transaction.update(referenciaProducto, {
                    cantidad: (Number(datosProducto.cantidad) || 0) - cantidad
                });

                const movimientoRef = doc(collection(db, "movimientos"));

                transaction.set(movimientoRef, {
                    productoId: referenciaProducto.id,
                    productoNombre: datosProducto.nombre,
                    tipo: "salida",
                    cantidad,
                    motivo: "Pedido de tienda pública",
                    fecha: new Date()
                });
            });

            const compraRef = doc(collection(db, "compras"));

            transaction.set(compraRef, {
                clienteId: referenciaCliente.id,
                clienteNombre: datosCliente.nombre,
                productos: productosPedido,
                total,
                abonoInicial,
                saldoPendiente: saldoDeEstaCompra,
                tipo: tipoVenta,
                fecha: new Date()
            });

            const saldoNuevo = (Number(datosCliente.saldo) || 0) + saldoDeEstaCompra;

            transaction.update(referenciaCliente, {
                totalCompras: (Number(datosCliente.totalCompras) || 0) + total,
                totalAbonos: (Number(datosCliente.totalAbonos) || 0) + abonoInicial,
                saldo: saldoNuevo,
                estado: saldoNuevo > 0 ? "Pendiente" : "Al día"
            });

            transaction.update(referenciaPedido, {
                estado: "Confirmado",
                clienteId: referenciaCliente.id,
                fechaConfirmacion: new Date()
            });
        });

        await cargarPedidosFirebase();
        await cargarProductosFirebase();
        await cargarMovimientosFirebase();
        await cargarClientesFirebase();
        await cargarHistorialCuentasFirebase();

        alert("Pedido confirmado y registrado correctamente.");

    } catch (error) {
        console.error("Error confirmando pedido:", error);
        alert("No se pudo confirmar el pedido: " + error.message);
    }
}

// =========================================
// CANCELAR PEDIDO
// =========================================

async function cancelarPedido(pedidoId) {
    if (!confirm("¿Deseás cancelar este pedido?")) return;

    try {
        const referencia = doc(db, "pedidos", pedidoId);

        await runTransaction(db, async transaction => {
            const documento = await transaction.get(referencia);

            if (!documento.exists()) {
                throw new Error("El pedido no existe.");
            }

            const datos = documento.data();

            if (datos.estado && datos.estado !== "Pendiente") {
                throw new Error("Este pedido ya fue procesado.");
            }

            transaction.update(referencia, {
                estado: "Cancelado"
            });
        });

        await cargarPedidosFirebase();
        alert("Pedido cancelado.");

    } catch (error) {
        console.error("Error cancelando pedido:", error);
        alert("No se pudo cancelar el pedido: " + error.message);
    }
}

// =========================================
// MENÚ DE ADMINISTRACIÓN
// =========================================

async function mostrarSeccionAdmin(nombre) {
    document.querySelectorAll(".seccion-admin").forEach(seccion => {
        seccion.style.display = "none";
    });

    let seccionesMostrar = [];

    if (nombre === "inventario") {
        seccionesMostrar = [
            "seccion-inventario",
            "seccion-lista-inventario"
        ];
    } else if (nombre === "historiales") {
        seccionesMostrar = [
            "seccion-historial-clientes",
            "seccion-historial-inventario"
        ];
    } else {
        seccionesMostrar = [`seccion-${nombre}`];
    }

    seccionesMostrar.forEach(id => {
        const seccion = obtenerElemento(id);

        if (seccion) {
            seccion.style.display = "block";
        }
    });

    document.querySelectorAll("[data-pestana]").forEach(boton => {
        boton.classList.toggle(
            "activo",
            boton.dataset.pestana === nombre
        );
    });

    if (nombre === "historiales") {
        await Promise.all([
            cargarMovimientosFirebase(),
            cargarHistorialCuentasFirebase()
        ]);
    }

    if (nombre === "inventario") {
        mostrarProductos();
    }

    if (nombre === "clientes") {
        mostrarClientes();
    }

    if (nombre === "pedidos") {
        await cargarPedidosFirebase();
    }
}


// =========================================
// CONEXIÓN DE BOTONES
// =========================================

function configurarEventosAdmin() {
    document.querySelectorAll("[data-pestana]").forEach(boton => {
        boton.addEventListener("click", () => {
            mostrarSeccionAdmin(boton.dataset.pestana);
        });
    });

    const eventos = {
        guardarProducto: guardarProducto,
        guardarCategoria: guardarCategoria,
        guardarCliente: guardarCliente,
        registrarMovimiento: registrarMovimiento,
        agregarProductoCompra: agregarProductoCompra,
        registrarCompra: registrarCompra,
        registrarAbono: registrarAbono
    };

    Object.entries(eventos).forEach(([id, funcion]) => {
        const elemento = obtenerElemento(id);

        if (elemento) {
            elemento.addEventListener("click", funcion);
        }
    });

    const buscarProducto = obtenerElemento("buscarProducto");

    if (buscarProducto) {
        buscarProducto.addEventListener("input", mostrarProductos);
    }

    const buscarCliente = obtenerElemento("buscarCliente");

    if (buscarCliente) {
        buscarCliente.addEventListener("input", mostrarClientes);
    }
}

// =========================================
// INICIAR ADMINISTRACIÓN
// =========================================
async function iniciarAdmin() {
    try {
        aplicarEstilosAdmin();
        configurarEventosAdmin();

        await cargarCategoriasFirebase();
        await cargarProductosFirebase();
        await cargarMovimientosFirebase();
        await cargarClientesFirebase();
        await cargarHistorialCuentasFirebase();
        await cargarPedidosFirebase();

        mostrarCarritoCompra();
        await mostrarSeccionAdmin("productos");

        console.log("Administración iniciada correctamente.");
// =========================================
// PORTADA DE LA TIENDA
// =========================================

function comprimirPortada(archivo) {
    return new Promise((resolve, reject) => {
        const lector = new FileReader();
        lector.onload = (evento) => {
            const img = new Image();
            img.onload = () => {
                const maxAncho = 1200;
                let ancho = img.width;
                let alto = img.height;

                if (ancho > maxAncho) {
                    alto = Math.round((alto * maxAncho) / ancho);
                    ancho = maxAncho;
                }

                const canvas = document.createElement("canvas");
                canvas.width = ancho;
                canvas.height = alto;
                const ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0, ancho, alto);

                resolve(canvas.toDataURL("image/jpeg", 0.78));
            };
            img.onerror = reject;
            img.src = evento.target.result;
        };
        lector.onerror = reject;
        lector.readAsDataURL(archivo);
    });
}

async function cargarPortadaAdmin() {
    try {
        const snap = await getDoc(doc(db, "configuracion", "portada"));
        const vista = obtenerElemento("vistaPreviaPortada");
        if (!vista) return;

        if (snap.exists() && snap.data().imagen) {
            vista.src = snap.data().imagen;
            vista.style.display = "block";
        } else {
            vista.src = "";
            vista.style.display = "none";
        }
    } catch (error) {
        console.error("Error cargando portada:", error);
    }
}

async function guardarPortada() {
    const archivo = obtenerElemento("fotoPortada")?.files?.[0];
    if (!archivo) {
        alert("Seleccioná una imagen primero.");
        return;
    }

    const boton = obtenerElemento("guardarPortada");
    if (boton) {
        boton.disabled = true;
        boton.textContent = "Subiendo...";
    }

    try {
        const imagen = await comprimirPortada(archivo);
        await setDoc(doc(db, "configuracion", "portada"), {
            imagen,
            actualizada: new Date()
        });

        const vista = obtenerElemento("vistaPreviaPortada");
        if (vista) {
            vista.src = imagen;
            vista.style.display = "block";
        }
        if (obtenerElemento("fotoPortada")) obtenerElemento("fotoPortada").value = "";

        alert("Portada actualizada en tiempo real.");
    } catch (error) {
        console.error("Error guardando portada:", error);
        alert("No se pudo guardar la portada: " + error.message);
    } finally {
        if (boton) {
            boton.disabled = false;
            boton.textContent = "Guardar portada";
        }
    }
}

async function eliminarPortada() {
    if (!confirm("¿Querés eliminar la foto de portada actual?")) return;

    try {
        await setDoc(doc(db, "configuracion", "portada"), {
            imagen: "",
            actualizada: new Date()
        });

        const vista = obtenerElemento("vistaPreviaPortada");
        if (vista) {
            vista.src = "";
            vista.style.display = "none";
        }
        if (obtenerElemento("fotoPortada")) obtenerElemento("fotoPortada").value = "";

        alert("Portada eliminada.");
    } catch (error) {
        console.error("Error eliminando portada:", error);
        alert("No se pudo eliminar la portada: " + error.message);
    }
}

document.addEventListener("click", (evento) => {
    const boton = evento.target.closest("button");
    if (!boton) return;

    if (boton.id === "guardarPortada") {
        guardarPortada();
    } else if (boton.id === "eliminarPortada") {
        eliminarPortada();
    }
});

cargarPortadaAdmin();

    } catch (error) {
        console.error("Error iniciando administración:", error);
        alert("No se pudo iniciar la administración: " + error.message);
    }
}

// =========================================
// SEGURIDAD Y CONTROL DE ACCESO
// =========================================

let adminYaIniciado = false;

function configurarSeguridadAdmin() {
    const btnEntrar = obtenerElemento("btnIniciarSesion");
    const btnSalir = obtenerElemento("btnCerrarSesion");
    const btnCambiarClave = obtenerElemento("btnCambiarClave");

    btnEntrar?.addEventListener("click", async () => {
        const correo = obtenerElemento("loginCorreo")?.value.trim() || "";
        const clave = obtenerElemento("loginClave")?.value || "";
        const msg = obtenerElemento("mensajeLogin");

        if (!correo || !clave) {
            if (msg) msg.textContent = "Ingresá tu correo y contraseña.";
            return;
        }

        btnEntrar.disabled = true;
        btnEntrar.textContent = "Verificando...";
        if (msg) msg.textContent = "";

        try {
            await signInWithEmailAndPassword(auth, correo, clave);
        } catch (error) {
            if (msg) msg.textContent = "Correo o contraseña incorrectos.";
        } finally {
            btnEntrar.disabled = false;
            btnEntrar.textContent = "Entrar al panel";
        }
    });

    btnSalir?.addEventListener("click", async () => {
        await signOut(auth);
    });

    btnCambiarClave?.addEventListener("click", async () => {
        const usuario = auth.currentUser;
        if (!usuario) return;

        const nuevaClave = prompt("Escribí la nueva contraseña (mínimo 6 caracteres):");
        if (!nuevaClave) return;

        if (nuevaClave.length < 6) {
            alert("La contraseña debe tener al menos 6 caracteres.");
            return;
        }

        try {
            await updatePassword(usuario, nuevaClave);
            alert("¡Contraseña actualizada correctamente! Usala en tu próximo inicio de sesión.");
        } catch (error) {
            if (error.code === "auth/requires-recent-login") {
                alert("Por seguridad, cerrá sesión, volvé a entrar e intentá cambiar la contraseña de inmediato.");
            } else {
                alert("No se pudo cambiar la contraseña: " + error.message);
            }
        }
    });

    onAuthStateChanged(auth, async (usuario) => {
        const loginBox = obtenerElemento("pantallaLogin");
        const header = obtenerElemento("encabezadoAdmin");
        const main = obtenerElemento("contenidoAdmin");
        const footer = obtenerElemento("pieAdmin");

        if (usuario) {
            if (loginBox) loginBox.style.display = "none";
            if (header) header.style.display = "block";
            if (main) main.style.display = "block";
            if (footer) footer.style.display = "block";

            if (!adminYaIniciado) {
                adminYaIniciado = true;
                await iniciarAdmin();
            }
        } else {
            if (loginBox) loginBox.style.display = "block";
            if (header) header.style.display = "none";
            if (main) main.style.display = "none";
            if (footer) footer.style.display = "none";
        }
    });
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", configurarSeguridadAdmin);
} else {
    configurarSeguridadAdmin();
}


