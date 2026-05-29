// Elementos del DOM
const productoForm = document.getElementById('productoForm');
const tablaProductos = document.getElementById('tablaProductos');

let editandoID = null;

// Inicializar vista al cargar la pagina
document.addEventListener('DOMContentLoaded', () => {
    mostrarProductos();
});

// Formulario de agregar o editar producto
productoForm.addEventListener('submit', function(event) {
    event.preventDefault();

    const nombre = document.getElementById('nombreProd').value.trim();
    const precio = parseFloat(document.getElementById('precioProd').value);
    const stock = parseInt(document.getElementById('stockProd').value);

    let productos = JSON.parse(localStorage.getItem('productos')) || [];

    if (precio <= 0 || stock < 0) {
        alert("Por favor ingresa valores válidos (precio mayor a 0 y stock mayor o igual a 0).");
        return;
    }

    if (editandoID) {
        // Actualizar producto existente
        productos = productos.map(p => {
            if (p.id === editandoID) {
                return { ...p, nombre: nombre, precio: precio, stock: stock };
            }
            return p;
        });
        
        editandoID = null;
        document.getElementById('btnGuardarProd').innerText = "Agregar al Inventario";
    } else {
        // Crear nuevo producto
        const nuevoProducto = { 
            id: Date.now(), 
            nombre: nombre, 
            precio: precio, 
            stock: stock 
        };
        productos.push(nuevoProducto);
    }

    localStorage.setItem('productos', JSON.stringify(productos));
    productoForm.reset();
    mostrarProductos();
    alert("¡Inventario actualizado con éxito!");
});

// Listar productos en la tabla
function mostrarProductos() {
    const productos = JSON.parse(localStorage.getItem('productos')) || [];
    tablaProductos.innerHTML = "";

    productos.forEach((prod) => {
        const fila = document.createElement('tr');
        const qrId = `qr-${prod.id}`;

        fila.innerHTML = `
            <td><strong>${prod.nombre}</strong></td>
            <td>$${prod.precio.toLocaleString()} COP</td>
            <td>${prod.stock} unidades</td>
            <td>
                <div id="${qrId}"></div>
            </td>
            <td>
                <button onclick="prepararEdicion(${prod.id})" class="btn btn-warning" style="background:orange; color:white; border:none; width:auto; padding:5px 10px;">Editar</button>
                <button onclick="eliminarProducto(${prod.id})" class="btn btn-danger" style="background:red; color:white; border:none; width:auto; padding:5px 10px;">Eliminar</button>
            </td>
        `;
        tablaProductos.appendChild(fila);

        // Generar codigo QR del producto
        new QRCode(document.getElementById(qrId), {
            text: `Producto: ${prod.nombre}\nPrecio: $${prod.precio} COP\nID: ${prod.id}`,
            width: 60,
            height: 60
        });
    });

    // Calcular el valor total del inventario
    const totalDinero = productos.reduce((sum, p) => sum + (p.precio * p.stock), 0);
    const resumen = document.getElementById('resumenCaja');
    
    if (resumen) {
        resumen.innerHTML = `Valor Total del Inventario: $${totalDinero.toLocaleString()} COP`;
    }
}

// Cargar producto en el formulario para editar
function prepararEdicion(id) {
    const productos = JSON.parse(localStorage.getItem('productos')) || [];
    const prod = productos.find(p => p.id === id);

    if (prod) {
        document.getElementById('nombreProd').value = prod.nombre;
        document.getElementById('precioProd').value = prod.precio;
        document.getElementById('stockProd').value = prod.stock;

        editandoID = id;
        document.getElementById('btnGuardarProd').innerText = "Guardar Cambios";
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

// Eliminar producto del inventario
function eliminarProducto(id) {
    const confirmar = confirm("¿Estás seguro de que deseas eliminar este producto del inventario?");
    
    if (confirmar) {
        let productos = JSON.parse(localStorage.getItem('productos')) || [];
        productos = productos.filter(p => p.id !== id);
        
        localStorage.setItem('productos', JSON.stringify(productos));
        mostrarProductos();
        alert("Producto eliminado del inventario.");
    }
}
