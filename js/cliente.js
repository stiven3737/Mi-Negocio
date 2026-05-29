// Elementos del DOM
const vitrina = document.getElementById('vitrina');
const tablaPedidos = document.getElementById('tablaPedidos');
const btnPagar = document.getElementById('btnPagar');
const seccionTicket = document.getElementById('seccionTicket');
const contenidoTicket = document.getElementById('contenidoTicket');
const ticketFecha = document.getElementById('ticketFecha');
const bienvenidaCliente = document.getElementById('bienvenidaCliente');

// Cargar la vista segun la sesion activa
document.addEventListener('DOMContentLoaded', () => {
    const usuarioActivo = JSON.parse(sessionStorage.getItem('sesionUsuario'));

    if (usuarioActivo) {
        bienvenidaCliente.innerText = `¡Hola, ${usuarioActivo.nombre}! - Vitrina de Productos`;

        if (usuarioActivo.rol === 'admin') {
            document.getElementById('navAdminProd').style.display = 'inline-block';
            document.getElementById('navAdminUser').style.display = 'inline-block';
        }
    } else {
        bienvenidaCliente.innerText = `Modo Invitado - Vitrina de Productos`;
    }

    mostrarVitrina();
    mostrarPedidos();
});

// Renderizar vitrina de productos
function mostrarVitrina() {
    const productos = JSON.parse(localStorage.getItem('productos')) || [];
    vitrina.innerHTML = "";

    if (productos.length === 0) {
        vitrina.innerHTML = `<p style="grid-column: 1/-1; color: yellow;">No hay productos disponibles en el inventario en este momento.</p>`;
        return;
    }

    productos.forEach(p => {
        const div = document.createElement('div');
        div.className = "producto-item";
        
        const tieneStock = p.stock > 0;
        const botonComprar = tieneStock 
            ? `<button onclick="hacerPedido('${p.nombre}', ${p.precio})">Solicitar Compra</button>` 
            : `<button style="background: grey; cursor: not-allowed;" disabled>Sin Stock</button>`;

        div.innerHTML = `
            <span><strong>${p.nombre}</strong></span>
            <span style="color: green; font-weight: bold;">$${p.precio.toLocaleString()} COP</span>
            <span style="font-size: 13px; color: #555;">Disponibles: ${p.stock} u.</span>
            ${botonComprar}
        `;
        vitrina.appendChild(div);
    });
}

// Agregar producto al listado de compras (carrito)
function hacerPedido(nombreProd, precioProd) {
    let pedidos = JSON.parse(localStorage.getItem('pedidos')) || [];
    const pedidoExistente = pedidos.find(p => p.producto === nombreProd);

    if (pedidoExistente) {
        pedidoExistente.cantidad += 1;
    } else {
        const nuevoPedido = {
            id: Date.now(),
            producto: nombreProd,
            precio: precioProd,
            cantidad: 1
        };
        pedidos.push(nuevoPedido);
    }

    localStorage.setItem('pedidos', JSON.stringify(pedidos));
    mostrarPedidos();
}

// Listar pedidos en el carrito
function mostrarPedidos() {
    const pedidos = JSON.parse(localStorage.getItem('pedidos')) || [];
    tablaPedidos.innerHTML = "";

    if (pedidos.length === 0) {
        tablaPedidos.innerHTML = `<tr><td colspan="3" style="text-align:center;">El carrito de compras está vacío.</td></tr>`;
        return;
    }

    pedidos.forEach(p => {
        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td><strong>${p.producto}</strong></td>
            <td>${p.cantidad} unidades</td>
            <td>
                <button onclick="editarCantidad(${p.id})" class="btn btn-warning" style="background: orange; color: white; border: none;">Editar Cantidad</button>
                <button onclick="eliminarPedido(${p.id})" class="btn btn-danger" style="background: red; color: white; border: none;">Eliminar</button>
            </td>
        `;
        tablaPedidos.appendChild(fila);
    });
}

// Editar cantidad solicitada de un pedido
function editarCantidad(id) {
    let pedidos = JSON.parse(localStorage.getItem('pedidos')) || [];
    const pedido = pedidos.find(p => p.id === id);

    if (pedido) {
        const nuevaCantInput = prompt(`¿Cuántas unidades deseas de '${pedido.producto}'?`, pedido.cantidad);
        if (nuevaCantInput === null) return;

        const nuevaCant = parseInt(nuevaCantInput);

        if (!isNaN(nuevaCant) && nuevaCant > 0) {
            const productos = JSON.parse(localStorage.getItem('productos')) || [];
            const prodInventario = productos.find(p => p.nombre === pedido.producto);

            if (prodInventario && nuevaCant > prodInventario.stock) {
                alert(`No puedes solicitar esa cantidad. El stock disponible en tienda es de ${prodInventario.stock} unidades.`);
                return;
            }

            pedidos = pedidos.map(p => p.id === id ? { ...p, quantity: nuevaCant } : p); // Nota: mantenemos mapeo correcto de la propiedad cantidad
            pedidos = pedidos.map(p => p.id === id ? { ...p, cantidad: nuevaCant } : p);
            localStorage.setItem('pedidos', JSON.stringify(pedidos));
            mostrarPedidos();
        } else {
            alert("Por favor, ingresa un número válido y mayor a cero.");
        }
    }
}

// Quitar un pedido del carrito
function eliminarPedido(id) {
    let pedidos = JSON.parse(localStorage.getItem('pedidos')) || [];
    pedidos = pedidos.filter(p => p.id !== id);
    localStorage.setItem('pedidos', JSON.stringify(pedidos));
    mostrarPedidos();
}

// Procesar el pago, descontar inventario y REGISTRAR LA VENTA
if (btnPagar) {
    btnPagar.addEventListener('click', () => {
        const pedidos = JSON.parse(localStorage.getItem('pedidos')) || [];
        let productos = JSON.parse(localStorage.getItem('productos')) || [];

        if (pedidos.length === 0) {
            alert("No tienes solicitudes de compra pendientes en el carrito.");
            return;
        }

        // Validar disponibilidad de stock
        let errorStock = false;
        pedidos.forEach(ped => {
            const prod = productos.find(p => p.nombre === ped.producto);
            if (!prod || prod.stock < ped.cantidad) {
                alert(`¡Lo sentimos! No hay suficiente stock para: ${ped.producto}. Disponibles: ${prod ? prod.stock : 0}`);
                errorStock = true;
            }
        });

        if (errorStock) return;

        // Descontar stock
        productos = productos.map(prod => {
            const pedidoAsociado = pedidos.find(ped => ped.producto === prod.nombre);
            if (pedidoAsociado) {
                return { ...prod, stock: prod.stock - pedidoAsociado.cantidad };
            }
            return prod;
        });

        localStorage.setItem('productos', JSON.stringify(productos));

        // Obtener datos del cliente para el ticket y el registro
        const usuarioActivo = JSON.parse(sessionStorage.getItem('sesionUsuario'));
        const nombreCliente = usuarioActivo ? usuarioActivo.nombre : "Invitado General";
        const emailCliente = usuarioActivo ? usuarioActivo.email : "N/A";

        let filasTicket = "";
        let granTotal = 0;

        // Recorrer pedidos para construir filas del ticket y sumar el total
        pedidos.forEach(p => {
            const subtotal = p.precio * p.cantidad;
            granTotal += subtotal;
            filasTicket += `
                <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                    <span>${p.producto} x${p.cantidad}</span>
                    <span>$${subtotal.toLocaleString()} COP</span>
                </div>
            `;
        });

        const fechaActual = new Date().toLocaleString();
        ticketFecha.innerText = fechaActual;

        // =========================================================================
        // NUEVA SECCIÓN COMPROMETIDA CON EL PROFESOR: GUARDAR HISTORIAL DE VENTAS
        // =========================================================================
        
        // 1. Obtener el historial previo de ventas o inicializar un arreglo vacío
        let ventasHistorial = JSON.parse(localStorage.getItem('ventas')) || [];

        // 2. Crear la estructura del objeto de la nueva venta realizada
        const nuevaVenta = {
            idVenta: Date.now(),             // ID único identificador de factura
            fecha: fechaActual,              // Estampa de tiempo exacta del pago
            cliente: nombreCliente.toUpperCase(),
            email: emailCliente,
            productosComprados: pedidos,     // Detalle completo del carrito pagado
            totalPagado: granTotal           // Dinero total recaudado en esta venta
        };

        // 3. Agregar el registro de la venta al arreglo acumulador
        ventasHistorial.push(nuevaVenta);

        // 4. Guardar la lista actualizada en LocalStorage bajo la clave 'ventas'
        localStorage.setItem('ventas', JSON.stringify(ventasHistorial));

        // =========================================================================

        // Renderizar la interfaz visual del ticket en la pantalla del usuario
        contenidoTicket.innerHTML = `
            <p><strong>Cliente:</strong> ${nombreCliente.toUpperCase()}</p>
            <p><strong>Email:</strong> ${emailCliente}</p>
            <p>---------------------------------------</p>
            ${filasTicket}
            <p>---------------------------------------</p>
            <div style="display: flex; justify-content: space-between; font-weight: bold; font-size: 1.1rem;">
                <span>TOTAL A PAGAR:</span>
                <span>$${granTotal.toLocaleString()} COP</span>
            </div>
            <p style="text-align: center; margin-top: 20px; font-weight: bold;">*** ¡GRACIAS POR TU COMPRA! ***</p>
        `;

        seccionTicket.style.display = "block";
        seccionTicket.scrollIntoView({ behavior: 'smooth' });

        // Vaciar el carrito (pedidos activos) del LocalStorage y actualizar las tablas
        localStorage.removeItem('pedidos');
        mostrarVitrina();
        mostrarPedidos();

        alert("¡Compra realizada con éxito! El registro ha quedado almacenado en el sistema.");
    });
}
