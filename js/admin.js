// ==========================================================
// SCRIPT DE GESTIÓN DE PRODUCTOS (CRUD) - EXPLICACIÓN COLOQUIAL
// Hecho al estilo de las clases del Profe Alexander Villa
// ==========================================================

// 1. CAPTURA DE LOS ELEMENTOS QUE USAREMOS DEL HTML
const productoForm = document.getElementById('productoForm');
const tablaProductos = document.getElementById('tablaProductos');

// Bandera global para saber si estamos editando un producto o creando uno nuevo
let editandoID = null;

// 2. LEER: Apenas cargue la página, mostramos los productos que ya están en el inventario
document.addEventListener('DOMContentLoaded', () => {
    mostrarProductos();
});

// 3. FUNCIÓN PRINCIPAL: CONTROLAR EL FORMULARIO (CREAR O EDITAR)
productoForm.addEventListener('submit', function(event) {
    event.preventDefault(); // Detenemos el envío automático del formulario

    // Capturamos los datos de los inputs del formulario
    const nombre = document.getElementById('nombreProd').value.trim();
    const precio = parseFloat(document.getElementById('precioProd').value);
    const stock = parseInt(document.getElementById('stockProd').value);

    // Jalamos la lista de productos de la "caja fuerte" (LocalStorage) o creamos una vacía si no hay nada
    let productos = JSON.parse(localStorage.getItem('productos')) || [];

    // Validamos que los datos sean lógicos
    if (precio <= 0 || stock < 0) {
        alert("Por favor ingresa valores válidos (precio mayor a 0 y stock mayor o igual a 0).");
        return;
    }

    if (editandoID) {
        // --- MODO EDICIÓN (UPDATE) ---
        // Si la bandera tiene un ID, buscamos el producto y actualizamos sus datos
        productos = productos.map(p => {
            if (p.id === editandoID) {
                // Retornamos el mismo producto pero con la información modificada
                return { ...p, nombre: nombre, precio: precio, stock: stock };
            }
            return p; // Los demás productos se quedan igualitos
        });
        
        editandoID = null; // Apagamos la bandera para la próxima
        // Cambiamos el texto del botón de vuelta al original
        document.getElementById('btnGuardarProd').innerText = "Agregar al Inventario";
    } else {
        // --- MODO CREACIÓN (CREATE) ---
        // Si la bandera está vacía, creamos un producto nuevo con ID único usando Date.now()
        const nuevoProducto = { 
            id: Date.now(), 
            nombre: nombre, 
            precio: precio, 
            stock: stock 
        };
        productos.push(nuevoProducto); // Lo agregamos al arreglo
    }

    // Guardamos la lista actualizada de productos en LocalStorage
    localStorage.setItem('productos', JSON.stringify(productos));

    // Limpiamos el formulario y refrescamos la tabla en pantalla
    productoForm.reset();
    mostrarProductos();
    alert("¡Inventario actualizado con éxito!");
});

// 4. FUNCIÓN PARA MOSTRAR LOS PRODUCTOS EN LA TABLA (LEER - READ)
function mostrarProductos() {
    const productos = JSON.parse(localStorage.getItem('productos')) || [];
    
    // Limpiamos la tabla para que al refrescar no se nos dupliquen las filas
    tablaProductos.innerHTML = "";

    // Dibujamos cada producto en una fila de la tabla
    productos.forEach((prod) => {
        const fila = document.createElement('tr');
        const qrId = `qr-${prod.id}`; // ID único para el contenedor del código QR de cada producto

        fila.innerHTML = `
            <td><strong>${prod.nombre}</strong></td>
            <td>$${prod.precio.toLocaleString()} COP</td>
            <td>${prod.stock} unidades</td>
            <td>
                <!-- Aquí se generará el código QR dinámicamente -->
                <div id="${qrId}"></div>
            </td>
            <td>
                <button onclick="prepararEdicion(${prod.id})" class="btn btn-warning" style="background:orange; color:white; border:none; width:auto; padding:5px 10px;">Editar</button>
                <button onclick="eliminarProducto(${prod.id})" class="btn btn-danger" style="background:red; color:white; border:none; width:auto; padding:5px 10px;">Eliminar</button>
            </td>
        `;
        tablaProductos.appendChild(fila);

        // Generamos el código QR automáticamente usando la librería QRCode.js
        // Encripta el nombre del producto y su precio para poder escanearlo
        new QRCode(document.getElementById(qrId), {
            text: `Producto: ${prod.nombre}\nPrecio: $${prod.precio} COP\nID: ${prod.id}`,
            width: 60,
            height: 60
        });
    });

    // --- CALCULAR EL VALOR TOTAL DEL INVENTARIO ---
    // Multiplicamos el precio por la cantidad de cada producto y los sumamos
    const totalDinero = productos.reduce((sum, p) => sum + (p.precio * p.stock), 0);
    const resumen = document.getElementById('resumenCaja');
    
    if (resumen) {
        resumen.innerHTML = `Valor Total del Inventario: $${totalDinero.toLocaleString()} COP`;
    }
}

// 5. FUNCIÓN PARA PREPARAR LA EDICIÓN (Subir los datos de la fila al formulario)
function prepararEdicion(id) {
    const productos = JSON.parse(localStorage.getItem('productos')) || [];
    // Buscamos el producto por su ID
    const prod = productos.find(p => p.id === id);

    if (prod) {
        // Llenamos los inputs con los datos del producto seleccionado
        document.getElementById('nombreProd').value = prod.nombre;
        document.getElementById('precioProd').value = prod.precio;
        document.getElementById('stockProd').value = prod.stock;

        editandoID = id; // Encendemos la bandera con el ID del producto que vamos a editar
        document.getElementById('btnGuardarProd').innerText = "Guardar Cambios"; // Cambiamos el texto del botón
        window.scrollTo({ top: 0, behavior: 'smooth' }); // Subimos la pantalla con suavidad para ver el formulario
    }
}

// 6. FUNCIÓN PARA ELIMINAR UN PRODUCTO (BORRAR - DELETE)
function eliminarProducto(id) {
    const confirmar = confirm("¿Estás seguro de que deseas eliminar este producto del inventario?");
    
    if (confirmar) {
        let productos = JSON.parse(localStorage.getItem('productos')) || [];
        
        // Filtramos: dejamos todos los productos excepto el que queremos borrar
        productos = productos.filter(p => p.id !== id);
        
        // Guardamos los cambios en LocalStorage y volvemos a dibujar la tabla
        localStorage.setItem('productos', JSON.stringify(productos));
        mostrarProductos();
        alert("Producto eliminado del inventario.");
    }
}
