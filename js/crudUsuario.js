// ==========================================================
// SCRIPT DE GESTIÓN DE USUARIOS (CRUD) - EXPLICACIÓN COLOQUIAL
// Hecho al estilo de las clases del Profe Alexander Villa
// ==========================================================

// 1. CAPTURA DE LOS BOTONES Y FORMULARIOS DEL HTML
const formUsuario = document.getElementById('signupForm');
const tablaUsuarios = document.getElementById('tbody');
const btnGuardar = document.getElementById('btnGuardar');
const btnActualizar = document.getElementById('btnActualizar');

// Variable global para recordar qué correo estamos editando actualmente
let correoEditando = null;

// 2. LEER: Mostrar los usuarios de LocalStorage apenas cargue la página
document.addEventListener('DOMContentLoaded', () => {
    mostrarUsuarios();
});

// 3. FUNCIÓN PARA DIBUJAR LA TABLA DE USUARIOS (LEER - READ)
function mostrarUsuarios() {
    // Jalamos la lista de la "caja fuerte" (LocalStorage)
    const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
    
    // Limpiamos la tabla para que no se dupliquen las filas
    tablaUsuarios.innerHTML = "";

    // Recorremos los usuarios uno por uno usando un bucle forEach
    usuarios.forEach((usuario, index) => {
        // Creamos una nueva fila de tabla (tr)
        const fila = document.createElement('tr');
        
        // Le inyectamos el HTML de las celdas (td)
        // Agregamos botones para Editar y Eliminar pasándole el correo como identificador
        fila.innerHTML = `
            <th scope="row">${index + 1}</th>
            <td>${usuario.nombre}</td>
            <td>${usuario.email}</td>
            <td>${usuario.password}</td>
            <td>${usuario.rol}</td>
            <td>
                <button onclick="cargarUsuarioParaEditar('${usuario.email}')" class="btn btn-warning btn-sm" style="width:auto; margin-right:5px;">Editar</button>
                <button onclick="eliminarUsuario('${usuario.email}')" class="btn btn-danger btn-sm" style="width:auto;">Eliminar</button>
            </td>
        `;
        
        // Pegamos la fila al cuerpo de la tabla
        tablaUsuarios.appendChild(fila);
    });
}

// 4. CREAR NUEVO USUARIO (CREAR - CREATE)
formUsuario.addEventListener('submit', (e) => {
    e.preventDefault(); // Detener el envío automático

    // Capturamos lo que el usuario escribió
    const name = document.getElementById('name').value.trim().toLowerCase();
    const email = document.getElementById('email').value.trim().toLowerCase();
    const password = document.getElementById('password').value.trim();
    const rol = document.getElementById('rol').value.trim().toLowerCase();

    // Validación básica de campos vacíos
    if (!name || !email || !password || !rol) {
        alert("Favor ingresar todos los datos completos");
        return;
    }

    // Validación de roles permitidos (sólo 'admin' o 'cliente')
    if (rol !== 'admin' && rol !== 'cliente') {
        alert("El rol debe ser 'admin' o 'cliente'");
        return;
    }

    // Cargamos la lista actual de LocalStorage
    let usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];

    // Verificamos si el correo ya existe
    const existe = usuarios.find(u => u.email === email);
    if (existe) {
        alert("El usuario ya existe, no es posible registrar el mismo correo");
        return;
    }

    // Agregamos el nuevo objeto usuario al arreglo
    usuarios.push({
        nombre: name,
        email: email,
        password: password.toLowerCase(), // Convertimos a minúsculas para alinearnos con el login del profesor
        rol: rol
    });

    // Guardamos la lista en LocalStorage
    localStorage.setItem('usuarios', JSON.stringify(usuarios));

    alert("¡Usuario creado con éxito!");
    formUsuario.reset(); // Limpiamos los cajoncitos del formulario
    mostrarUsuarios(); // Refrescamos la tabla
});

// 5. CARGAR DATOS EN EL FORMULARIO PARA EDITAR (PREPARAR MODIFICAR - UPDATE)
function cargarUsuarioParaEditar(email) {
    const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
    
    // Buscamos al usuario en la lista usando su correo único
    const usuario = usuarios.find(u => u.email === email);

    if (usuario) {
        // Rellenamos los inputs con la información actual
        document.getElementById('name').value = usuario.nombre;
        document.getElementById('email').value = usuario.email;
        // Deshabilitamos el input del correo para que no lo cambien (ya que es el ID único)
        document.getElementById('email').disabled = true;
        document.getElementById('password').value = usuario.password;
        document.getElementById('rol').value = usuario.rol;

        // Recordamos el correo del usuario que estamos modificando
        correoEditando = email;

        // Cambiamos los botones: ocultamos Guardar y mostramos Actualizar
        btnGuardar.style.display = 'none';
        btnActualizar.style.display = 'inline-block';
    }
}

// 6. GUARDAR LOS CAMBIOS DEL USUARIO EDITADO (MODIFICAR - UPDATE)
btnActualizar.addEventListener('click', () => {
    // Capturamos los nuevos datos del formulario
    const name = document.getElementById('name').value.trim().toLowerCase();
    const password = document.getElementById('password').value.trim();
    const rol = document.getElementById('rol').value.trim().toLowerCase();

    // Validación de campos vacíos
    if (!name || !password || !rol) {
        alert("Favor ingresar todos los datos completos");
        return;
    }

    // Validación de roles permitidos
    if (rol !== 'admin' && rol !== 'cliente') {
        alert("El rol debe ser 'admin' o 'cliente'");
        return;
    }

    let usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];

    // Mapeamos (actualizamos) el arreglo de usuarios
    usuarios = usuarios.map(u => {
        if (u.email === correoEditando) {
            // Retornamos el usuario con los campos modificados
            return {
                nombre: name,
                email: u.email, // Mantiene su correo original
                password: password.toLowerCase(), // Convertimos a minúsculas para alinearnos con el login del profesor
                rol: rol
            };
        }
        return u; // Si no es el que editamos, lo dejamos tal cual
    });

    // Guardamos los cambios en LocalStorage
    localStorage.setItem('usuarios', JSON.stringify(usuarios));

    alert("¡Usuario actualizado correctamente!");

    // Reseteamos el formulario y los botones
    formUsuario.reset();
    document.getElementById('email').disabled = false; // Habilitamos de nuevo el correo
    btnGuardar.style.display = 'inline-block';
    btnActualizar.style.display = 'none';
    correoEditando = null; // Limpiamos la bandera

    mostrarUsuarios(); // Refrescamos la tabla
});

// 7. ELIMINAR UN USUARIO (ELIMINAR - DELETE)
function eliminarUsuario(email) {
    // Pedimos confirmación al usuario para no borrar por error
    const confirmar = confirm(`¿Estás seguro de que deseas eliminar al usuario con correo ${email}?`);
    
    if (confirmar) {
        let usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];

        // Filtramos la lista: dejamos todos MENOS el que tiene el correo que queremos borrar
        usuarios = usuarios.filter(u => u.email !== email);

        // Guardamos la lista limpia en LocalStorage
        localStorage.setItem('usuarios', JSON.stringify(usuarios));

        alert("Usuario eliminado con éxito.");
        mostrarUsuarios(); // Refrescamos la tabla
    }
}
