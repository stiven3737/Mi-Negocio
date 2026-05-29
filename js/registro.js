// Registro de nuevos usuarios
const formRegistro = document.getElementById('signupForm');

formRegistro.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('name').value.trim().toLowerCase();
    const email = document.getElementById('email').value.trim().toLowerCase();
    const password = document.getElementById('password').value.trim();

    // Validacion de campos vacios
    if (!name || !email || !password) {
        alert('Favor ingresar todos los datos completos');
        return;
    }

    // Validacion de contraseña segura
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*(),.?":{}|<>_\-+=]).{8,15}$/;
    if (!passwordRegex.test(password)) {
        alert('Contraseña débil, debe contener:\n- Mínimo 8 caracteres\n- Máximo 15 caracteres\n- Mínimo una mayúscula\n- Mínimo una minúscula\n- Mínimo un carácter especial (!@#$%^*)\n- Mínimo un número');
        return;
    }

    const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
    const validarCorreo = usuarios.find(usuario => usuario.email === email);

    if (validarCorreo) {
        alert('El usuario ya existe, no es posible registrarlo nuevamente');
        return;
    }

    // Guardar nuevo usuario con rol cliente
    usuarios.push({
        nombre: name,
        email: email,
        password: password.toLowerCase(),
        rol: "cliente"
    });

    localStorage.setItem('usuarios', JSON.stringify(usuarios));
    alert('Usuario registrado con Éxito');
    window.location.href = 'login.html';
});
