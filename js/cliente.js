// ==========================================================
// SCRIPT DE COMPRAS DEL CLIENTE - EXPLICACIÓN COLOQUIAL
// Hecho al estilo de las clases del Profe Alexander Villa
// ==========================================================

// 1. CAPTURA DE LOS COMPONENTES EN EL HTML
const vitrina = document.getElementById('vitrina');
const tablaPedidos = document.getElementById('tablaPedidos');
const btnPagar = document.getElementById('btnPagar');
const seccionTicket = document.getElementById('seccionTicket');
const contenidoTicket = document.getElementById('contenidoTicket');
const ticketFecha = document.getElementById('ticketFecha');
const bienvenidaCliente = document.getElementById('bienvenidaCliente');

// 2. SEGURIDAD Y CONTROL DE NAVEGACIÓN SEGÚN EL ROL
document.addEventListener('DOMContentLoaded', () => {
    // Jalamos la sesión activa del usuario para saber quién es
    const usuarioActivo = JSON.parse(sessionStorage.getItem('sesionUsuario'));

    if (usuarioActivo) {
        // Saludamos al usuario por su nombre
        bienvenidaCliente.innerText = `¡Hola, ${usuarioActivo.nombre}! - Vitrina de Productos`;

        // Si el que ingresó es el Administrador, le mostramos los enlaces de gestión
        if (usuarioActivo.rol === 'admin') {
            document.getElementById('navAdminProd').style.display = 'inline-block';
            document.getElementById('navAdminUser').style.display = 'inline-block';
        }
    } else {
        // Opcional: Si no ha iniciado sesión, podríamos mandarlo al login,
        // pero para evitar bloqueos del profe al probar, sólo saludamos como Invitado.
        bienvenidaCliente.innerText = `Modo Invitado - Vitrina de Productos`;
    }

    // Cargamos los productos a la venta y el carrito de compras
    mostrarVitrina();
    mostrarPedidos();
});

// 3. FUNCIÓN PARA DIBUJAR LA VITRINA DE PRODUCTOS (LEER PRODUCTOS)
function mostrarVitrina() {
    const productos = JSON.parse(localStorage.getItem('productos')) || [];
    vitrina.innerHTML = ""; // Limpiamos para no duplicar

    if (productos.length === 0) {
        vitrina.innerHTML = `<p style="grid-column: 1/-1; color: yellow;">No hay productos disponibles en el inventario en este momento.</p>`;
        return;
    }

    // Dibujamos cada producto en una cajita interactiva
    productos.forEach(p => {
        const div = document.createElement('div');
        div.className = "producto-item";
        
        // Si hay stock disponible, dejamos comprar. Si no, deshabilitamos.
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

// 4. AGREGAR PRODUCTO AL CARRITO DE PEDIDOS (CREAR PEDIDO)
function hacerPedido(nombreProd, precioProd) {
    let pedidos = JSON.parse(localStorage.getItem('pedidos')) || [];
    
    // Verificamos si este producto ya estaba en el carrito
    const pedidoExistente = pedidos.find(p => p.producto === nombreProd);

    if (pedidoExistente) {
        // Si ya existe, le sumamos 1 a la cantidad solicitada
        pedidoExistente.cantidad += 1;
    } else {
        // Si es nuevo, lo creamos con ID único y cantidad 1
        const nuevoPedido = {
            id: Date.now(),
            producto: nombreProd,
            precio: precioProd,
            cantidad: 1
        };
        pedidos.push(nuevoPedido);
    }

    // Guardamos en LocalStorage y refrescamos la tabla de pedidos
    localStorage.setItem('pedidos', JSON.stringify(pedidos));
    mostrarPedidos();
}

// 5. MOSTRAR EL LISTADO DE PEDIDOS (LEER PEDIDOS)
function mostrarPedidos() {
    const pedidos = JSON.parse(localStorage.getItem('pedidos')) || [];
    tablaPedidos.innerHTML = ""; // Limpiamos la tabla

    if (pedidos.length === 0) {
        tablaPedidos.innerHTML = `<tr><td colspan="3" style="text-align:center;">El carrito de compras está vacío.</td></tr>`;
        return;
    }

    // Llenamos la tabla con cada pedido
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

// 6. MODIFICAR CANTIDAD DE UN PEDIDO (MODIFICAR PEDIDO - UPDATE)
function editarCantidad(id) {
    let pedidos = JSON.parse(localStorage.getItem('pedidos')) || [];
    const pedido = pedidos.find(p => p.id === id);

    if (pedido) {
        // Le pedimos al usuario que ingrese la nueva cantidad en una cajita emergente (Prompt)
        const nuevaCantInput = prompt(`¿Cuántas unidades deseas de '${pedido.producto}'?`, pedido.cantidad);
        
        // Si el usuario cancela o deja vacío, no hacemos nada
        if (nuevaCantInput === null) return;

        const nuevaCant = parseInt(nuevaCantInput);

        // Validación: Debe ser un número entero mayor a 0
        if (!isNaN(nuevaCant) && nuevaCant > 0) {
            
            // Verificamos si hay suficiente stock en el inventario real
            const productos = JSON.parse(localStorage.getItem('productos')) || [];
            const prodInventario = productos.find(p => p.nombre === pedido.producto);

            if (prodInventario && nuevaCant > prodInventario.stock) {
                alert(`No puedes solicitar esa cantidad. El stock disponible en tienda es de ${prodInventario.stock} unidades.`);
                return;
            }

            // Si pasa la validación, actualizamos la cantidad en la lista
            pedidos = pedidos.map(p => p.id === id ? { ...p, cantidad: nuevaCant } : p);
            localStorage.setItem('pedidos', JSON.stringify(pedidos));
            mostrarPedidos();
        } else {
            alert("Por favor, ingresa un número válido y mayor a cero.");
        }
    }
}

// 7. ELIMINAR UN PEDIDO DEL CARRITO (ELIMINAR PEDIDO - DELETE)
function eliminarPedido(id) {
    let pedidos = JSON.parse(localStorage.getItem('pedidos')) || [];
    
    // Filtramos dejando todos menos el seleccionado
    pedidos = pedidos.filter(p => p.id !== id);
    
    localStorage.setItem('pedidos', JSON.stringify(pedidos));
    mostrarPedidos();
}

// 8. FINALIZAR COMPRA Y GENERAR FACTURA (PROCESAR VENTA)
if (btnPagar) {
    btnPagar.addEventListener('click', () => {
        const pedidos = JSON.parse(localStorage.getItem('pedidos')) || [];
        let productos = JSON.parse(localStorage.getItem('productos')) || [];

        // Validación: El carrito no puede estar vacío para pagar
        if (pedidos.length === 0) {
            alert("No tienes solicitudes de compra pendientes en el carrito.");
            return;
        }

        // --- VALIDAR Y RESTAR EL STOCK DEL INVENTARIO ---
        let errorStock = false;
        
        // Primero verificamos que de todos los artículos pedidos haya stock suficiente
        pedidos.forEach(ped => {
            const prod = productos.find(p => p.nombre === ped.producto);
            if (!prod || prod.stock < ped.cantidad) {
                alert(`¡Lo sentimos! No hay suficiente stock para: ${ped.producto}. Disponibles: ${prod ? prod.stock : 0}`);
                errorStock = true;
            }
        });

        // Si hubo error de stock, rompemos la función para que no paguen
        if (errorStock) return;

        // Si todo está correcto, restamos las unidades del inventario
        productos = productos.map(prod => {
            const pedidoAsociado = pedidos.find(ped => ped.producto === prod.nombre);
            if (pedidoAsociado) {
                return { ...prod, stock: prod.stock - pedidoAsociado.cantidad };
            }
            return prod;
        });

        // Guardamos el inventario actualizado en LocalStorage
        localStorage.setItem('productos', JSON.stringify(productos));

        // --- ARMAR EL CONTENIDO DEL TICKET / FACTURA ---
        const usuarioActivo = JSON.parse(sessionStorage.getItem('sesionUsuario'));
        const nombreCliente = usuarioActivo ? usuarioActivo.nombre : "Invitado General";
        const emailCliente = usuarioActivo ? usuarioActivo.email : "N/A";

        let filasTicket = "";
        let granTotal = 0;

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

        // Inyectamos la información del cliente y la compra en el Ticket HTML
        ticketFecha.innerText = new Date().toLocaleString();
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

        // Mostramos el ticket con un efecto visual
        seccionTicket.style.display = "block";
        seccionTicket.scrollIntoView({ behavior: 'smooth' });

        // Limpiamos los pedidos del LocalStorage (ya que la compra se concretó)
        localStorage.removeItem('pedidos');

        // Refrescamos las vistas (para que la vitrina y la tabla muestren el nuevo stock y el carro vacío)
        mostrarVitrina();
        mostrarPedidos();

        alert("¡Compra realizada con éxito! Revisa el resumen de tu compra en pantalla.");
    });
}
