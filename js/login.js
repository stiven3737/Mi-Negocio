// ==========================================
// SCRIPT DE INICIO DE SESIÓN (LOGIN)
// Adaptado EXACTAMENTE al código del profesor Alexander Villa
// ==========================================

// --- CREAR UN ADMIN POR DEFECTO PARA PRUEBAS ---
// Se ejecuta al cargar para asegurar que admin@tienda.com tenga la contraseña admin123!
document.addEventListener('DOMContentLoaded', () => {
    let usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
    
    // Buscamos si ya existe el usuario con correo admin@tienda.com
    const indexAdmin = usuarios.findIndex(u => u.email === 'admin@tienda.com');
    
    if (indexAdmin !== -1) {
        // Si ya existe, nos aseguramos de que su contraseña y rol sean correctos
        usuarios[indexAdmin].password = 'admin123!';
        usuarios[indexAdmin].rol = 'admin';
    } else {
        // Si no existe, lo creamos nuevo
        usuarios.push({
            nombre: "Administrador General",
            email: "admin@tienda.com",
            password: "admin123!",
            rol: "admin"
        });
    }
    
    // Guardamos la lista actualizada
    localStorage.setItem('usuarios', JSON.stringify(usuarios));
    console.log("¡Usuario administrador sincronizado! (admin@tienda.com / admin123!)");
});

// obtener el formulario desde el Html
const formularioLogin = document.getElementById('loginForm');

formularioLogin.addEventListener('submit',(e)=>{

    e.preventDefault();

    // capturamos los valores que contienen los input's del html que email y el password
    const email = document.getElementById('email').value.trim().toLowerCase();
    const pass = document.getElementById('password').value.trim().toLowerCase();

    //Obtener la lista de usuarios registrados en el local store
    const Usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];

    // buscar coincidencia dentro del objeto con el email y el password ingresados por el usuario 
    const validarUser = Usuarios.find(usuario => usuario.email === email && usuario.password === pass);


    if(!validarUser){
        alert('Usuario y/o contraseña incorrecto');
    }else{
        //Mensaje de bienvenida
        alert(` Bienvenido señor ${validarUser.rol}  ${validarUser.nombre} a la administración de su perfil`);

        // guardar los datos del usuario y registrar el inicio de sesión
        sessionStorage.setItem('sesionUsuario',JSON.stringify(validarUser));
        
        // validar el tipo de rol del usuario y redirigir a la pagina correspondiente
        if(validarUser.rol === 'cliente'){ 
            window.location.href = 'perfil-cliente.html';
        } else {
            // redirigir al usuario a la pagina de home
            window.location.href='home.html';
        }
    }
});
