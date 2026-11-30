document.addEventListener("DOMContentLoaded", async () => {
    await window.AppDB.initDB();

    const registerForm = document.getElementById("register-form");
    if (!registerForm) return;

    // Escucha en tiempo real para activar/desactivar el botón según las reglas
    document.getElementById("reg-password").addEventListener("input", () => {
        validatePasswordRules('reg-password', 'btn-submit-reg', 'req-');
    });

    registerForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const name = document.getElementById("reg-name").value.trim();
        const surname = document.getElementById("reg-surname").value.trim();
        const dob = document.getElementById("reg-dob").value;
        const email = document.getElementById("reg-email").value.trim();
        const username = document.getElementById("reg-username").value.trim();
        const password = document.getElementById("reg-password").value;
        const passwordConfirm = document.getElementById("reg-password-confirm").value;
        const question = document.getElementById("reg-question").value;
        const answer = document.getElementById("reg-answer").value.trim();

        // Validar que nombre y apellido no tengan símbolos o números
        const nameRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
        if (!nameRegex.test(name) || !nameRegex.test(surname)) {
            return showMessage("register-msg", "Los nombres y apellidos no pueden contener números ni caracteres especiales.", "error");
        }

        // Mayoría de edad (+14 años)
        const birthDate = new Date(dob);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        if (today.getMonth() < birthDate.getMonth() || (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate())) {
            age--;
        }
        if (age < 14) {
            return showMessage("register-msg", "Registro denegado. Debes ser mayor de 14 años.", "error");
        }

        // Validar que el correo solo sea @gmail.com, @alu.bue.edu.ar o @bue.edu.ar
        const allowedEmailRegex = /^[^\s@]+@(gmail\.com|alu\.bue\.edu\.ar|bue\.edu\.ar)$/i;
        if (!allowedEmailRegex.test(email)) {
            return showMessage("register-msg", "El correo electrónico solo puede ser @gmail.com, @alu.bue.edu.ar o @bue.edu.ar.", "error");
        }

        // Contraseñas idénticas
        if (password !== passwordConfirm) {
            return showMessage("register-msg", "Las contraseñas ingresadas no coinciden.", "error");
        }

        // Verificar que el nombre de usuario no haya sido usado en otra cuenta en SQLite
        const usuarioRepetido = window.AppDB.query(
            `SELECT id_usuario FROM usuarios WHERE LOWER(username) = LOWER(?)`,
            [username]
        );
        if (usuarioRepetido.length > 0) {
            return showMessage("register-msg", "Este nombre de usuario ya fue usado en otra cuenta. Elige uno diferente.", "error");
        }

        // Verificar correo duplicado sin importar mayúsculas en SQLite
        const emailRepetido = window.AppDB.query(
            `SELECT id_usuario FROM usuarios WHERE LOWER(email) = LOWER(?)`,
            [email]
        );
        if (emailRepetido.length > 0) {
            return showMessage("register-msg", "Este correo electrónico ya está vinculado a otra cuenta.", "error");
        }

        // Guardar usuario en SQLite (usando la columna password_hash de db.js)
        window.AppDB.db.run(
            `INSERT INTO usuarios (nombre, apellido, dob, email, username, password_hash, question, answer) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [name, surname, dob, email, username, password, question, answer]
        );

        // Persistir cambios en OPFS
        await window.AppDB.save();

        showMessage("register-msg", "¡Cuenta creada con éxito! Redirigiendo...", "success");
        setTimeout(() => {
            window.location.href = "./login.html";
        }, 2000);
    });
});
