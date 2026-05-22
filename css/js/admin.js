// 1. CAPTURA DE ELEMENTOS DEL HTML
const productoForm = document.getElementById('productoForm');
const tablaProductos = document.getElementById('tablaProductos');
const btnOscuro = document.getElementById('btnOscuro');

let editandoID = null; // Bandera para saber si creamos o editamos

// 2. AL CARGAR LA PÁGINA: Mostramos el inventario guardado
document.addEventListener('DOMContentLoaded', () => {
    mostrarProductos();
});

// 3. FUNCIÓN PRINCIPAL: CONTROLAR EL FORMULARIO (CREAR O EDITAR)
productoForm.addEventListener('submit', function(event) {
    event.preventDefault();

    // Capturamos los datos de los cuadritos de texto
    const nombre = document.getElementById('nombreProd').value;
    const precio = parseFloat(document.getElementById('precioProd').value);
    const stock = parseInt(document.getElementById('stockProd').value);

    // Traemos la "caja" de productos o creamos una vacía si no hay nada
    let productos = JSON.parse(localStorage.getItem('productos')) || [];

    if (editandoID) {
        // MODO EDICIÓN: Buscamos el producto y cambiamos sus datos
        productos = productos.map(p => {
            if (p.id === editandoID) {
                return { ...p, nombre, precio, stock };
            }
            return p;
        });
        editandoID = null; // Apagamos la bandera
        document.querySelector('#productoForm button').innerText = "Agregar al Inventario";
    } else {
        // MODO CREACIÓN: Registramos un producto nuevo con ID único
        const nuevoProducto = { 
            id: Date.now(), 
            nombre: nombre, 
            precio: precio, 
            stock: stock 
        };
        productos.push(nuevoProducto);
    }

    // Guardamos la lista actualizada en la memoria del navegador
    localStorage.setItem('productos', JSON.stringify(productos));

    // Limpiamos el formulario y refrescamos la pantalla
    productoForm.reset();
    mostrarProductos();
    alert("¡Inventario actualizado con éxito!");
});

// 4. FUNCIÓN PARA MOSTRAR LOS PRODUCTOS Y CALCULAR EL TOTAL (LEER)
function mostrarProductos() {
    const productos = JSON.parse(localStorage.getItem('productos')) || [];
    
    // Limpiamos la tabla para no duplicar filas visualmente
    tablaProductos.innerHTML = "";

    // Dibujamos cada producto en la tabla y generamos su QR
    productos.forEach((prod) => {
        const fila = document.createElement('tr');
        const qrId = `qr-${prod.id}`; // ID único para el contenedor del QR

        fila.innerHTML = `
            <td>${prod.nombre}</td>
            <td>$${prod.precio}</td>
            <td>${prod.stock} u.</td>
            <td><div id="${qrId}"></div></td>
            <td>
                <button onclick="prepararEdicion(${prod.id})" style="background:orange; color:white;">Editar</button>
                <button onclick="eliminarProducto(${prod.id})" style="background:red; color:white;">Eliminar</button>
            </td>
        `;
        tablaProductos.appendChild(fila);

        // Generamos el código QR automáticamente en su respectiva celda
        new QRCode(document.getElementById(qrId), {
            text: `Producto: ${prod.nombre} - Precio: ${prod.precio}`,
            width: 60,
            height: 60
        });
    });

    // CALCULAMOS EL VALOR TOTAL (Esto debe estar adentro para que se actualice al cambiar el stock)
    const totalDinero = productos.reduce((sum, p) => sum + (p.precio * p.stock), 0);
    const resumen = document.getElementById('resumenCaja');
    if (resumen) {
        resumen.innerHTML = `<h4>Valor Total en Inventario: $${totalDinero}</h4>`;
    }
}

// 5. FUNCIÓN PARA PREPARAR LA EDICIÓN (Subir los datos al formulario)
function prepararEdicion(id) {
    const productos = JSON.parse(localStorage.getItem('productos')) || [];
    const prod = productos.find(p => p.id === id);

    if (prod) {
        document.getElementById('nombreProd').value = prod.nombre;
        document.getElementById('precioProd').value = prod.precio;
        document.getElementById('stockProd').value = prod.stock;

        editandoID = id; // Activamos la bandera con el ID del producto
        document.querySelector('#productoForm button').innerText = "Guardar Cambios";
        window.scrollTo(0, 0); // Sube la pantalla para ver el formulario
    }
}

// 6. FUNCIÓN PARA ELIMINAR UN PRODUCTO (BORRAR)
function eliminarProducto(id) {
    let productos = JSON.parse(localStorage.getItem('productos')) || [];
    
    // Dejamos en la lista todos los productos MENOS el que queremos borrar
    productos = productos.filter(p => p.id !== id);
    
    // Guardamos los cambios y redibujamos
    localStorage.setItem('productos', JSON.stringify(productos));
    mostrarProductos();
}

// 7. SCRIPT DEL MODO OSCURO
if (btnOscuro) {
    btnOscuro.addEventListener('click', () => {
        document.body.style.backgroundColor = document.body.style.backgroundColor === 'rgb(31, 41, 55)' ? '#f3f4f6' : '#1f2937';
        document.body.style.color = document.body.style.color === 'white' ? '#1f2937' : 'white';
    });
}