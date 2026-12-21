# Velvet Paper

**Un espacio para tus ideas.**

Plataforma web de comercio electrónico para una librería y papelería en La Paz, Bolivia. Incluye una tienda para compradores y un panel de gestión para empleados y administradores.

## 1. Qué permite hacer

- Consultar el catálogo, buscar productos, ver sus imágenes y elegir variantes.
- Registrarse, iniciar sesión y editar el perfil.
- Guardar favoritos y administrar el carrito.
- Confirmar pedidos con recojo en tienda o delivery. El delivery tiene un costo de Bs 5.
- Elegir pago por QR o efectivo en delivery. El personal confirma el QR y registra la entrega. En el pago en efectivo, la entrega registra el cobro.
- Explorar los diseños de cuadernos personalizados y enviar las especificaciones por WhatsApp.
- Consultar estrellas, premios disponibles y avance hacia el siguiente premio.
- Gestionar pedidos, inventario, solicitudes de cuadernos y canjes desde el panel del personal.
- Administrar productos, categorías, empleados y premios según los permisos del rol. Consultar reportes y descargar información en Excel.

## 2. Tecnologías

| Parte | Tecnología |
| --- | --- |
| Interfaz | React, Vite, JavaScript, CSS y Lucide |
| API | Node.js y Express |
| Arquitectura | MVC con una capa de servicios |
| Base de datos | PostgreSQL |
| Acceso a datos | Prisma ORM |
| Validación | Zod |
| Sesión | JWT en cookie HttpOnly |
| Contraseñas | bcryptjs |
| Seguridad HTTP | Helmet y CORS |
| Correo | Nodemailer, si se activa la verificación por correo |
| Versiones | Git y GitHub |

## 3. Requisitos previos

Instala en tu equipo

1. Node.js 22.12 o posterior de la serie 22, con npm incluido. También puedes usar una versión compatible más reciente.
2. PostgreSQL 15 o posterior y, si prefieres una interfaz gráfica, pgAdmin 4.
3. Git. GitHub Desktop es opcional para clonar y gestionar cambios.
4. Visual Studio Code u otro editor.

Puedes consultar las versiones desde PowerShell

```powershell
node --version
npm --version
git --version
```

pgAdmin permite administrar PostgreSQL. El servicio de PostgreSQL debe estar iniciado para que la API se conecte.

## 4. Abrir el proyecto

Clona el repositorio desde GitHub Desktop o desde una terminal con la URL del repositorio compartida por el equipo.

```powershell
git clone <URL_DEL_REPOSITORIO>
cd Velvet-Paper
```

Abre la carpeta raíz en VS Code. Debes ver las carpetas `backend` y `frontend`. Los comandos de las siguientes secciones parten de esa raíz, salvo cuando se indica otra carpeta.

```text
Velvet-Paper/
  backend/
    prisma/
      schema.prisma
      migrations/
    scripts/
    src/
      config/
      middleware/
      modules/
      app.js
      server.js
    .env.example
    package.json
  frontend/
    public/
    src/
      api/
      components/
      datos/
      App.jsx
    .env.example
    vite.config.js
    package.json
  README.md
```

Cada carpeta tiene su propio archivo de dependencias. No hay un comando de instalación en la raíz.

## 5. Crear la base de datos

Si ya tienes una base del equipo, consulta la sección 9 antes de ejecutar comandos que cambien su estructura.

Para una instalación nueva, abre pgAdmin y conecta tu servidor PostgreSQL. En **Databases**, selecciona **Create > Database**, escribe `Velvet_Paper` y guarda. Anota el usuario, la contraseña y el puerto del servidor. El puerto habitual es `5432`.

También puedes crear la base desde Query Tool, conectado a una base existente como `postgres`

```sql
CREATE DATABASE "Velvet_Paper";
```

El nombre distingue mayúsculas y minúsculas cuando se crea entre comillas. Usa el mismo nombre en la URL de conexión.

## 6. Configurar las variables

Desde la raíz, copia los ejemplos únicamente si todavía no tienes los archivos locales

```powershell
if (-not (Test-Path .\backend\.env)) { Copy-Item .\backend\.env.example .\backend\.env }
if (-not (Test-Path .\frontend\.env)) { Copy-Item .\frontend\.env.example .\frontend\.env }
```

Abre `backend/.env` y ajusta estos valores. Sustituye los marcadores de usuario y contraseña por los de tu servidor

```dotenv
NODE_ENV=development
PORT=4001
FRONTEND_URL=http://localhost:5174
DATABASE_URL="postgresql://USUARIO:CLAVE@localhost:5432/Velvet_Paper?schema=public"
JWT_SECRET=REEMPLAZAR_POR_UN_SECRETO_ALEATORIO
JWT_EXPIRES_IN=2h
EMAIL_VERIFICATION_MODE=simulated
```

Si la contraseña de PostgreSQL contiene caracteres como `@`, `#`, `/` o `%`, codifícalos para una URL antes de escribirlos en `DATABASE_URL`. Por ejemplo, `@` se representa como `%40`.

Genera un secreto local para JWT con

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copia el resultado en `JWT_SECRET`. Cada entorno debe tener su propio secreto. Conserva las variables SMTP del ejemplo si las necesitas para el modo de correo real.

En `frontend/.env` puedes definir el contacto de WhatsApp con el código de país y sin espacios

```dotenv
VITE_WHATSAPP_NUMBER=59177734332
```

La aplicación usa ese contacto de la tienda por defecto. Reinicia Vite después de cambiar variables del frontend.

### Verificación de correo

En desarrollo, `EMAIL_VERIFICATION_MODE=simulated` activa la cuenta al registrarla. Se mantiene la validación de correo único. Para enviar enlaces reales, configura `EMAIL_VERIFICATION_MODE=email`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` y `DEFAULT_FROM_EMAIL`. Ajusta `FRONTEND_URL` a la dirección accesible de la aplicación.

Si usas Gmail, la configuración SMTP puede requerir una contraseña de aplicación de la cuenta remitente. El comprador no necesita configurar Gmail ni una contraseña de aplicación. El modo simulado se rechaza en producción.

Los archivos `.env` contienen datos privados. Déjalos en tu equipo y comparte únicamente los archivos `.env.example` con el repositorio.

## 7. Instalar dependencias

Desde la raíz

```powershell
Set-Location backend
npm ci
```

En otra terminal ubicada en la raíz

```powershell
Set-Location frontend
npm ci
```

`npm ci` instala las versiones fijadas en cada `package-lock.json`. Si trabajas en una copia existente con cambios en las dependencias, revisa esos cambios antes de reinstalar.

## 8. Inicializar una base vacía

En una terminal ubicada en `backend`, con PostgreSQL iniciado y `backend/.env` configurado

```powershell
npm run db:push
npm run db:generate
```

El esquema Prisma crea las tablas principales. Los archivos SQL de `prisma/migrations` añaden restricciones y tablas auxiliares, incluidos premios, actividad, imágenes y canjes. En la base nueva, aplícalos en orden

```powershell
Get-ChildItem .\prisma\migrations -Directory | Sort-Object Name | ForEach-Object {
  $archivoSql = Join-Path $_.FullName "migration.sql"
  if (Test-Path $archivoSql) {
    npx prisma db execute --schema .\prisma\schema.prisma --file $archivoSql
    if ($LASTEXITCODE -ne 0) { throw "Falló la aplicación de $archivoSql" }
  }
}
```

Luego carga el catálogo y los planes de cuadernos

```powershell
node .\scripts\cargar-catalogo.js
node .\scripts\cargar-planes.js
```

Los scripts consultan y reutilizan registros existentes según sus identificadores. La carga inicial de catálogo necesita los archivos del frontend que vienen en el repositorio.

### Crear el administrador inicial

El panel permite al administrador crear empleados. Para una base nueva, puedes crear la primera cuenta desde PowerShell, situado en `backend`. La contraseña se solicita de forma oculta. El bloque no modifica una cuenta que ya exista con ese correo.

```powershell
$claveAdmin = Read-Host "Contraseña del administrador" -AsSecureString
$env:VELVET_ADMIN_PASSWORD = [System.Net.NetworkCredential]::new("", $claveAdmin).Password
try {
@'
import bcrypt from "bcryptjs";
import { prisma } from "./src/config/prisma.js";
const email = "velvetpaper@velvet.com";
const password = process.env.VELVET_ADMIN_PASSWORD || "";
try {
  if (password.length < 9 || !/[A-Z]/.test(password) || !/[0-9]|[^\p{L}\p{N}]/u.test(password))
    throw new Error("Usa al menos 9 caracteres, una mayúscula y un número o símbolo.");
  if (await prisma.user.findUnique({ where: { email } })) {
    console.log("El correo ya existe. No se modificó la cuenta.");
  } else {
    await prisma.user.create({ data: {
      email, passwordHash: await bcrypt.hash(password, 12),
      firstName: "Velvet", lastName: "Paper", phone: "+59170000000",
      address: "La Paz", role: "ADMIN", termsAccepted: true,
      emailVerifiedAt: new Date()
    }});
    console.log("Administrador creado.");
  }
} finally { await prisma.$disconnect(); }
'@ | node --input-type=module
} finally {
  Remove-Item Env:VELVET_ADMIN_PASSWORD -ErrorAction SilentlyContinue
  $claveAdmin = $null
}
```

Inicia sesión con el correo indicado y la contraseña que elegiste. El teléfono y la dirección del bloque son datos de ejemplo para la cuenta inicial.

## 9. Usar una base existente

Conserva tu `backend/.env` y confirma con el equipo qué servidor y base debes utilizar. Cada integrante puede trabajar con una base local independiente. Si comparten una base, coordinen los cambios de estructura y hagan una copia de seguridad antes de aplicarlos.

La carpeta `prisma/migrations` contiene ajustes SQL posteriores al esquema inicial. Revisa cuáles ya se aplicaron antes de ejecutar otro archivo. Para aplicar un ajuste pendiente desde `backend`

```powershell
npx prisma db execute --schema .\prisma\schema.prisma --file .\prisma\migrations\CARPETA_DEL_AJUSTE\migration.sql
```

Sustituye `CARPETA_DEL_AJUSTE` por el nombre real. `prisma db execute` ejecuta SQL y no registra su ejecución en el historial de migraciones de Prisma. Lleva un registro del equipo de los ajustes aplicados.

Evita ejecutar `db:push` sobre una base con datos sin revisar el cambio propuesto. Hay tablas auxiliares creadas por SQL que Prisma no representa por completo. No aceptes advertencias de pérdida de datos sin revisar la copia de seguridad y el esquema.

## 10. Iniciar la aplicación

Abre dos terminales de VS Code desde la raíz del proyecto.

**Terminal 1, API**

```powershell
Set-Location backend
npm run dev
```

La API escucha en el puerto definido por `PORT`, normalmente `4001`. Puedes abrir [la comprobación de la API](http://localhost:4001/api/health). La respuesta esperada es `{"ok":true}`.

**Terminal 2, interfaz**

```powershell
Set-Location frontend
npm run dev
```

Abre [Velvet Paper](http://localhost:5174). Si Vite elige otro puerto porque el 5174 está ocupado, usa la dirección que muestre la terminal y revisa `FRONTEND_URL`.

Vite envía las peticiones `/api` a `http://127.0.0.1:4001` de forma predeterminada. Si cambias el puerto de la API, ajusta también el destino del proxy antes de iniciar Vite

```powershell
$env:API_PROXY_TARGET="http://127.0.0.1:4001"
npm run dev
```

Mantén ambas terminales abiertas mientras usas la aplicación. Para detener cada servidor, pulsa `Ctrl+C` en su terminal.

## 11. Datos de demostración opcionales

Después de crear las tablas y cargar el catálogo, puedes añadir compradores y pedidos simulados desde `backend`

```powershell
node .\scripts\cargar-compradores-demo.js
node .\scripts\cargar-historial-demo.js
```

El primer script crea cuentas con correos `comprador.demo01@example.test` y sucesivos. Su contraseña de demostración es `VelvetPrueba9!`.

El segundo crea compradores con correos `historial.01@example.test` a `historial.20@example.test` y empleados `demo.ines@velvet.com`, `demo.marco@velvet.com` y `demo.elena@velvet.com`. Su contraseña de demostración es `VelvetDemo2026!`. También genera pedidos históricos y actividad del personal para explorar las estadísticas, los filtros y los canjes.

Estos datos se guardan en la base configurada y aparecen en los reportes. Úsalos en una base de desarrollo. Las contraseñas públicas de demostración son solo para esas cuentas de prueba.

## 12. Roles y funcionamiento

| Rol | Acceso |
| --- | --- |
| Comprador | Catálogo, favoritos, carrito, pedidos, perfil, estrellas y cuadernos personalizados |
| Empleado | Gestión operativa de pedidos, inventario, solicitudes de cuadernos y canjes |
| Administrador | Gestión del personal, productos, categorías, premios, reportes y configuración del QR, además de las operaciones del panel |

Cada compra válida de Bs 20 o más aporta una estrella. Los pedidos cancelados no cuentan. Un cuaderno personalizado completado con importe superior a Bs 25 también puede sumar una estrella. El saldo disponible descuenta los premios canjeados.

Los niveles de premios son 5, 15, 25, 35 y 50 estrellas. El personal registra los canjes. Para el premio de 50 estrellas, el panel permite asociar el canje a una solicitud de cuaderno personalizado sin costo.

El pago por QR requiere confirmación de la tienda. El sistema no verifica automáticamente una transferencia bancaria. En delivery en efectivo, marcar el pedido como entregado registra el cobro.

## 13. Arquitectura y API

La interfaz React llama a la API Express mediante JSON. Las rutas del backend se organizan por módulos

```text
Navegador React
    |
    v
Rutas Express → middleware → controlador → servicio → repositorio / Prisma
                                                            |
                                                       PostgreSQL
```

Los módulos están en `backend/src/modules`. Los controladores reciben las peticiones, los servicios aplican las reglas del negocio y Prisma permite consultar y actualizar PostgreSQL. Los repositorios se utilizan en los módulos que los incluyen. La interfaz y las llamadas a la API están en `frontend/src`.

| Ruta base | Uso |
| --- | --- |
| `/api/health` | Estado del proceso de la API |
| `/api/accounts` | Registro, sesión y perfil |
| `/api/catalogo` | Catálogo e imágenes |
| `/api/favoritos` | Favoritos del comprador |
| `/api/carrito` | Carrito del comprador |
| `/api/pedidos` | Pedidos del comprador |
| `/api/cuadernos` | Diseños y solicitudes de cuadernos |
| `/api/pago` | QR de pago |
| `/api/personal` | Gestión del personal autorizado |
| `/api/ajustes` | Contraseña y consulta de estrellas |

Las rutas protegidas requieren una sesión válida. La API comprueba el rol antes de permitir operaciones reservadas.

## 14. Comandos disponibles

| Carpeta | Comando | Uso |
| --- | --- | --- |
| `backend` | `npm run dev` | API con recarga al cambiar archivos |
| `backend` | `npm start` | Iniciar la API |
| `backend` | `npm run db:generate` | Generar el cliente Prisma |
| `backend` | `npm run db:format` | Dar formato al esquema Prisma |
| `backend` | `npm run db:push` | Sincronizar el esquema, principalmente para una base nueva |
| `frontend` | `npm run dev` | Iniciar Vite |
| `frontend` | `npm run build` | Generar la compilación en `dist` |
| `frontend` | `npm run preview` | Vista previa de la compilación |

## 15. Problemas frecuentes

### La página no abre

Comprueba que Vite siga ejecutándose y abre la URL que muestra su terminal. Para el catálogo y las operaciones de cuenta también debe estar iniciada la API.

### No se pudo conectar con Velvet Paper

Revisa que `npm run dev` esté activo en `backend`, que el puerto coincida con el proxy de Vite y que PostgreSQL esté iniciado. Comprueba `DATABASE_URL` en `backend/.env`. La ruta `/api/health` confirma que la API responde, pero no comprueba por sí sola la conexión a la base.

### El puerto ya está en uso

Si aparece `EADDRINUSE`, puede haber otra instancia abierta. Detén la instancia anterior con `Ctrl+C` o configura otro puerto junto con el proxy. En PowerShell puedes identificar el proceso que escucha en 4001

```powershell
Get-NetTCPConnection -LocalPort 4001 -State Listen | Select-Object LocalAddress, LocalPort, OwningProcess
```

### Prisma no puede generar el cliente

En Windows, un proceso de Node puede mantener bloqueado el motor de Prisma. Detén la API con `Ctrl+C` y vuelve a ejecutar `npm run db:generate` desde `backend`.

### Faltan tablas de premios o actividad

Confirma que la URL apunta a la base correcta y revisa los ajustes SQL de la sección 8 o 9. Una base creada solo con el esquema Prisma puede carecer de tablas auxiliares.

### El registro dice que el correo ya existe

Cada correo identifica una sola cuenta. Inicia sesión con esa cuenta o usa otro correo. En modo de correo real, revisa la configuración SMTP si falla el envío.

### La sesión no se mantiene

Abre la interfaz desde la URL de Vite y comprueba que las cookies estén habilitadas. Revisa `FRONTEND_URL` y el modo `NODE_ENV`. En producción las cookies de sesión requieren HTTPS.

## 16. Trabajo en equipo

Antes de empezar, actualiza tu rama desde GitHub Desktop o con Git. Revisa los cambios pendientes y acuerda con el equipo las modificaciones del esquema de datos.

```powershell
git status
git pull
```

Trabaja en una rama propia y revisa los archivos antes de confirmar cambios. No incluyas contraseñas, archivos `.env`, datos privados ni secretos JWT en los commits. Si Git muestra conflictos, conserva los cambios de ambas personas que correspondan y revisa el resultado antes de subirlo.

Para preparar la interfaz para una entrega, ejecuta `npm run build` en `frontend`. Un despliegue público requiere configurar HTTPS, las variables de producción y una base de datos protegida.
