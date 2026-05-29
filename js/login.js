// Inicializar administrador de prueba al cargar la pagina
document.addEventListener('DOMContentLoaded', () => {
    let usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
    const indexAdmin = usuarios.findIndex(u => u.email === 'admin@tienda.com');
    
    if (indexAdmin !== -1) {
        usuarios[indexAdmin].password = 'admin123!';
        usuarios[indexAdmin].rol = 'admin';
    } else {
        usuarios.push({
            nombre: "Administrador General",
            email: "admin@tienda.com",
            password: "admin123!",
            rol: "admin"
        });
    }
    
    localStorage.setItem('usuarios', JSON.stringify(usuarios));
});

// Capturar el formulario de login y procesar el envio
const formularioLogin = document.getElementById('loginForm');

formularioLogin.addEventListener('submit', (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value.trim().toLowerCase();
    const pass = document.getElementById('password').value.trim().toLowerCase();

    const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
    const validarUser = usuarios.find(usuario => usuario.email === email && usuario.password === pass);

    if (!validarUser) {
        alert('Usuario y/o contraseña incorrecto');
    } else {
        alert(`Bienvenido ${validarUser.rol} ${validarUser.nombre}`);
        sessionStorage.setItem('sesionUsuario', JSON.stringify(validarUser));
        
        if (validarUser.rol === 'cliente') { 
            window.location.href = 'perfil-cliente.html';
        } else {
            window.location.href = 'home.html';
        }
    }
});
