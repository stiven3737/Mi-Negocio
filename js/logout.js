// ==========================================
// SCRIPT DE CIERRE DE SESIÓN (LOGOUT)
// Explicado paso a paso en español coloquial
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    // 1. Buscamos el botón de cerrar sesión por su ID 'logout'
    const btnLogout = document.getElementById('logout');

    if (btnLogout) {
        // 2. Le agregamos un escuchador de clics
        btnLogout.addEventListener('click', () => {
            // 3. Confirmamos si de verdad quiere salir
            const confirmar = confirm("¿Deseas cerrar tu sesión actual?");
            
            if (confirmar) {
                // 4. Borramos al usuario activo de la memoria de sesión
                sessionStorage.removeItem('sesionUsuario');
                
                alert("Has cerrado sesión correctamente. ¡Hasta pronto!");
                
                // 5. Lo mandamos de vuelta al Login
                window.location.href = 'login.html';
            }
        });
    }
});
