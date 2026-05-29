// Manejo del cierre de sesion
document.addEventListener('DOMContentLoaded', () => {
    const btnLogout = document.getElementById('logout');

    if (btnLogout) {
        btnLogout.addEventListener('click', () => {
            const confirmar = confirm("¿Deseas cerrar tu sesión actual?");
            
            if (confirmar) {
                sessionStorage.removeItem('sesionUsuario');
                alert("Has cerrado sesión correctamente. ¡Hasta pronto!");
                window.location.href = 'login.html';
            }
        });
    }
});
