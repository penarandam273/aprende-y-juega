# Nube «Tareas de Jana» (Google Apps Script)

Se publica con la cuenta de Google de Jana (janamendozap@gmail.com).

1. Entra a https://script.google.com con la cuenta de Jana → **Nuevo proyecto** → nómbralo «Tareas de Jana».
2. Borra lo que trae `Código.gs` y pega todo el contenido de `Codigo.gs`.
3. (Opcional) En ⚙️ Configuración del proyecto marca «Mostrar el archivo de manifiesto» y pega `appsscript.json`.
4. Arriba elige la función **configurarPrimeraVez** → **Ejecutar** → acepta los permisos (Drive, Documentos y correo).
   En el registro aparece el **TOKEN**: cópialo.
5. (Opcional, para el resumen) ⚙️ Configuración del proyecto → **Propiedades del script** → agrega `CORREO_PAPA`
   con el correo de papá. Para recibirlo cada domingo a las 6 p. m., ejecuta **instalarResumenSemanal**.
6. **Implementar → Nueva implementación → Aplicación web**: Ejecutar como **Yo**, Acceso **Cualquier persona** → copia la URL que termina en `/exec`.
7. En la app: **Tareas con Owl → ☁️ Google** (pide el PIN de papá) → pega la URL y el token → **Guardar y probar**.

Si la cuenta de Jana es de menor de 13 años con Family Link, Google puede bloquear Apps Script; en ese caso papá
puede publicarlo con su propia cuenta y los trabajos quedarán en el Drive de papá.

Para cambiar el token: ejecuta **cambiarToken** y pega el nuevo en la app.

## Actualizar a la versión 3 (conocimiento comprimido de Aura)
1. Abre el proyecto «Tareas de Jana» en https://script.google.com con la cuenta de Jana.
2. Reemplaza todo `Código.gs` por el `Codigo.gs` nuevo y guarda (💾).
3. **Implementar → Gestionar implementaciones → ✏️ Editar → Versión: Nueva versión → Implementar.**
   La URL `/exec` y el token no cambian: no hay que tocar nada en la app.
4. En la app: ☁️ Respaldo → «☁️ Guardar en el Drive ahora».
