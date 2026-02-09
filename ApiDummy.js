let skip = 0;
const limit = 10;
let totalProductos = 0;
let filtrosActuales = {};

const tabla = document.getElementById("tablaProductos");
const infoPagina = document.getElementById("infoPagina");

const cargarProductos = (filtros = {}) => {
    filtrosActuales = filtros;

    let url = `https://dummyjson.com/products?limit=${limit}&skip=${skip}`;

    if (filtros.busqueda) {
        url = `https://dummyjson.com/products/search?q=${filtros.busqueda}`;
    }

    if (filtros.categoria) {
        url = `https://dummyjson.com/products/category/${filtros.categoria}`;
    }

    if (filtros.ordenar) {
        url += `&sortBy=${filtros.ordenar.campo}&order=${filtros.ordenar.tipo}`;
    }

    fetch(url)
        .then(res => res.json())
        .then(data => {
            totalProductos = data.total || data.products.length;
            renderizarTabla(data.products);
            actualizarBotonesPaginacion();
        });
};

const renderizarTabla = (productos) => {
    tabla.innerHTML = "";

    productos.forEach(p => {
        tabla.innerHTML += `
            <tr id="fila-${p.id}">
                <td>${p.id}</td>
                <td><img src="${p.thumbnail}" width="50"></td>
                <td>${p.title}</td>
                <td>$${p.price}</td>
                <td>${p.category}</td>
                <td>
                    <button onclick="editarProducto(${p.id})">Editar</button>
                    <button onclick="eliminarProducto(${p.id})">Eliminar</button>
                </td>
            </tr>
        `;
    });
};

const actualizarBotonesPaginacion = () => {
    const paginaActual = Math.floor(skip / limit) + 1;
    const totalPaginas = Math.ceil(totalProductos / limit);
    infoPagina.textContent = `Página ${paginaActual} de ${totalPaginas}`;
};

document.getElementById("btnAnterior").onclick = () => {
    if (skip >= limit) {
        skip -= limit;
        cargarProductos(filtrosActuales);
    }
};

document.getElementById("btnSiguiente").onclick = () => {
    if (skip + limit < totalProductos) {
        skip += limit;
        cargarProductos(filtrosActuales);
    }
};

document.getElementById("btnBuscar").onclick = () => {
    skip = 0;
    const texto = document.getElementById("inputBuscar").value.trim();
    cargarProductos({ busqueda: texto });
};

fetch("https://dummyjson.com/products/category-list")
    .then(res => res.json())
    .then(categorias => {
        const select = document.getElementById("selectCategoria");
        categorias.forEach(cat => {
            select.innerHTML += `<option value="${cat}">${cat}</option>`;
        });
    });

document.getElementById("selectCategoria").onchange = (e) => {
    skip = 0;
    const categoria = e.target.value;
    cargarProductos({ categoria });
};

document.getElementById("selectOrden").onchange = (e) => {
    const [campo, tipo] = e.target.value.split("-");
    cargarProductos({
        ...filtrosActuales,
        ordenar: { campo, tipo }
    });

};

document.getElementById("btnNuevo").onclick = () => {
    document.getElementById("formNuevoProducto").style.display = "block";
};

const cerrarFormulario = () => {
    document.getElementById("formNuevoProducto").style.display = "none";
};

const eliminarProducto = (id) => {
    if (!confirm("¿Eliminar producto?")) return;

    fetch(`https://dummyjson.com/products/${id}`, {
        method: "DELETE"
    })
        .then(res => res.json())
        .then(() => {
            document.getElementById(`fila-${id}`).remove();
            alert("Producto eliminado correctamente");
        });
};

const editarProducto = (id) => {
    const nuevoTitulo = prompt("Nuevo título:");
    const nuevoPrecio = prompt("Nuevo precio:");

    fetch(`https://dummyjson.com/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            title: nuevoTitulo,
            price: nuevoPrecio
        })
    })
        .then(res => res.json())
        .then(() => {
            alert("Producto actualizado");
            cargarProductos(filtrosActuales);
        });
};

document.getElementById("btnGuardarProducto").onclick = () => {
    const titulo = document.getElementById("nuevoTitulo").value;
    const precio = document.getElementById("nuevoPrecio").value;
    const categoria = document.getElementById("nuevaCategoria").value;

    fetch("https://dummyjson.com/products/add", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            title: titulo,
            price: precio,
            category: categoria
        })
    })
    .then(res => res.json())
    .then(producto => {
        alert("Producto agregado correctamente (simulado)");
        cerrarFormulario();
    });
};


cargarProductos();