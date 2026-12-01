# VetCloud SaaS – Sistema de Gestión Veterinaria

- Asignatura: TSY2201
- Docente: Alonso Castillo Pizarro
- Alumnos: Eduardo Meza, Rodolfo Valladares
- Grupo: 1
- Duoc UC

## Descripción del proyecto

VetCloud SaaS es una aplicación web orientada a la gestión de clínicas veterinarias. Su objetivo es facilitar la administración de veterinarias, usuarios, propietarios, mascotas, citas médicas e historiales clínicos desde una plataforma centralizada.

El sistema contempla perfiles de usuario para controlar el acceso según los permisos asignados.

Tecnologías

- Frontend: Angular 21, TypeScript, HTML y SCSS.
- Backend: Java 17 y Spring Boot 4.1.2.
- Base de datos: Oracle Autonomous Database.
- Autenticación: Microsoft Entra ID B2C.
- Despliegue frontend: AWS EC2, Docker y Nginx.
- Control de versiones: GitHub.

# Estructura del repositorio
- vetcloud-frontend: aplicación Angular.
- vetcloud-backend: servicios REST desarrollados con Spring Boot.
- database: scripts de base de datos.

# Ejecución en modo local
Requisitos: Java 17, Maven, Node.js 24, npm y Wallet de Oracle.

Backend
Descomprimir el Wallet de Oracle y configurar las siguientes variables desde PowerShell:

Ejecuciones vía powershell (seteo de variables):
$env:ORACLE_DB_USER = "vetcloud"
$cred = Get-Credential -UserName vetcloud -Message "Clave Oracle"
$env:ORACLE_DB_PASSWORD = $cred.GetNetworkCredential().Password
$env:ORACLE_WALLET_DIR = "C:\ruta"
La ruta del Wallet se debe ajustar según su ubicación real.

Desde la raíz del proyecto, en la misma terminal (vscode)

cd vetcloud-backend
mvn spring-boot:run

API REST: http://localhost:8080

Frontend
Abrir otra terminal desde la raíz del proyecto:

cd vetcloud-frontend
npm ci
npx ng serve

Acceso local: http://localhost:4200

El frontend se conecta a la API del backend en el puerto 8080. Para iniciar sesión se requiere un usuario autorizado en Microsoft Entra B2C.