// ==========================================
// SCRIPT DE REGISTRO - MI TIENDA
// Explicado paso a paso en español coloquial
// ==========================================

// 1. Agarramos el formulario de registro por su ID 'signupForm'
const formRegistro = document.getElementById('signupForm');

// 2. Le ponemos una oreja (escuchador) al evento 'submit' (cuando se envían los datos)
formRegistro.addEventListener('submit', (e) => {
    // Evitamos que la página se recargue sola y se borre todo
    e.preventDefault();

    // 3. Capturamos los datos que metió el usuario en los cuadritos de texto
    // Usamos trim() para borrar espacios vacíos a los lados y toLowerCase() para guardarlo en minúsculas
    const name = document.getElementById('name').value.trim().toLowerCase();
    const email = document.getElementById('email').value.trim().toLowerCase();
    const password = document.getElementById('password').value.trim();

    // 4. Validación: Verificamos que el usuario no haya dejado ningún campo vacío
    if (!name || !email || !password) {
        alert('Favor ingresar todos los datos completos');
        return; // Rompe la función para que no continúe el código
    }

    // 5. Validación de seguridad para la contraseña
    // Esta expresión regular (Regex) obliga a que la contraseña tenga:
    // - Mínimo 8 caracteres y máximo 15
    // - Al menos una letra minúscula (a-z)
    // - Al menos una letra mayúscula (A-Z)
    // - Al menos un número (0-9)
    // - Al menos un carácter especial (permite muchos más caracteres comunes como ., -, _, !, etc.)
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*(),.?":{}|<>_\-+=]).{8,15}$/;

    if (!passwordRegex.test(password)) {
        alert('Contraseña débil, debe contener:\n- Mínimo 8 caracteres\n- Máximo 15 caracteres\n- Mínimo una mayúscula\n- Mínimo una minúscula\n- Mínimo un carácter especial (!@#$%^*)\n- Mínimo un número');
        return; // Rompe la función para que no se registre si la contraseña es insegura
    }

    // 6. Jalamos la lista de usuarios que ya están en la memoria local (LocalStorage)
    // Si la memoria está vacía, creamos una lista vacía [ ]
    const Usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];

    // 7. Validación: Revisamos si ya hay alguien registrado con ese mismo correo electrónico
    const validarCorreo = Usuarios.find(usuario => usuario.email === email);

    if (validarCorreo) {
        alert('El usuario ya existe, no es posible registrarlo nuevamente');
        return; // Rompe la función
    } else {
        // 8. Si todo está perfecto, creamos el nuevo usuario y lo guardamos como "cliente"
        Usuarios.push({
            nombre: name,
            email: email,
            password: password.toLowerCase(), // Convertimos a minúsculas para que coincida con el login del profesor
            rol: "cliente" // Rol por defecto al registrarse
        });

        // 9. Guardamos la lista actualizada de usuarios de nuevo en la memoria local en formato de texto JSON
        localStorage.setItem('usuarios', JSON.stringify(Usuarios));

        alert('Usuario registrado con Éxito');

        // 10. Mandamos al usuario directamente a la página de inicio de sesión para que pueda ingresar
        window.location.href = 'login.html'; 
    }
});
