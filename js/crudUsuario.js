// Elementos del DOM
const formUsuario = document.getElementById('signupForm');
const tablaUsuarios = document.getElementById('tbody');
const btnGuardar = document.getElementById('btnGuardar');
const btnActualizar = document.getElementById('btnActualizar');

let correoEditando = null;

// Cargar lista al iniciar
document.addEventListener('DOMContentLoaded', () => {
    mostrarUsuarios();
});

// Listar usuarios en la tabla
function mostrarUsuarios() {
    const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
    tablaUsuarios.innerHTML = "";

    usuarios.forEach((usuario, index) => {
        const fila = document.createElement('tr');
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
        tablaUsuarios.appendChild(fila);
    });
}

// Crear nuevo usuario
formUsuario.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('name').value.trim().toLowerCase();
    const email = document.getElementById('email').value.trim().toLowerCase();
    const password = document.getElementById('password').value.trim();
    const rol = document.getElementById('rol').value.trim().toLowerCase();

    if (!name || !email || !password || !rol) {
        alert("Favor ingresar todos los datos completos");
        return;
    }

    if (rol !== 'admin' && rol !== 'cliente') {
        alert("El rol debe ser 'admin' o 'cliente'");
        return;
    }

    let usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];

    const existe = usuarios.find(u => u.email === email);
    if (existe) {
        alert("El usuario ya existe, no es posible registrar el mismo correo");
        return;
    }

    usuarios.push({
        nombre: name,
        email: email,
        password: password.toLowerCase(),
        rol: rol
    });

    localStorage.setItem('usuarios', JSON.stringify(usuarios));
    alert("¡Usuario creado con éxito!");
    formUsuario.reset();
    mostrarUsuarios();
});

// Cargar datos para edicion
function cargarUsuarioParaEditar(email) {
    const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
    const usuario = usuarios.find(u => u.email === email);

    if (usuario) {
        document.getElementById('name').value = usuario.nombre;
        document.getElementById('email').value = usuario.email;
        document.getElementById('email').disabled = true;
        document.getElementById('password').value = usuario.password;
        document.getElementById('rol').value = usuario.rol;

        correoEditando = email;

        btnGuardar.style.display = 'none';
        btnActualizar.style.display = 'inline-block';
    }
}

// Guardar cambios de usuario editado
btnActualizar.addEventListener('click', () => {
    const name = document.getElementById('name').value.trim().toLowerCase();
    const password = document.getElementById('password').value.trim();
    const rol = document.getElementById('rol').value.trim().toLowerCase();

    if (!name || !password || !rol) {
        alert("Favor ingresar todos los datos completos");
        return;
    }

    if (rol !== 'admin' && rol !== 'cliente') {
        alert("El rol debe ser 'admin' o 'cliente'");
        return;
    }

    let usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];

    usuarios = usuarios.map(u => {
        if (u.email === correoEditando) {
            return {
                nombre: name,
                email: u.email,
                password: password.toLowerCase(),
                rol: rol
            };
        }
        return u;
    });

    localStorage.setItem('usuarios', JSON.stringify(usuarios));
    alert("¡Usuario actualizado correctamente!");

    formUsuario.reset();
    document.getElementById('email').disabled = false;
    btnGuardar.style.display = 'inline-block';
    btnActualizar.style.display = 'none';
    correoEditando = null;

    mostrarUsuarios();
});

// Eliminar usuario
function eliminarUsuario(email) {
    const confirmar = confirm(`¿Estás seguro de que deseas eliminar al usuario con correo ${email}?`);
    
    if (confirmar) {
        let usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
        usuarios = usuarios.filter(u => u.email !== email);
        localStorage.setItem('usuarios', JSON.stringify(usuarios));
        alert("Usuario eliminado con éxito.");
        mostrarUsuarios();
    }
}
