# Alcance del proyecto

## Objetivos medibles

| Objetivo | Cómo lo medimos | Fecha |
|---|---|---|
| Un cliente puede publicar un problema y elegir una oferta desde el móvil | Probarlo con 5 personas: lo hacen sin ayuda en menos de 5 minutos | Enero 2027 |
| La API cumple las reglas de negocio | Todos los tests de la colección de Thunder Client en verde | Diciembre 2026 |
| El pago queda retenido hasta que el trabajo está hecho | En 10 de 10 contrataciones de prueba, el dinero se libera solo cuando el cliente da su conformidad | Enero 2027 |

## Qué entra y qué no (MoSCoW)

| Debe tener | Debería tener | Podría tener | No tendrá |
|---|---|---|---|
| Registro e inicio de sesión | Perfil del profesional | Notificaciones | Geolocalización |
| Publicar y ver problemas | Búsqueda y filtros | Panel de administración | Cuentas premium |
| Enviar y elegir ofertas | Valoraciones | Problemas destacados | App nativa para móvil |
| Pago retenido | Historial de contrataciones | | Verificación de profesionales |
| Chat entre cliente y profesional | | | |

## Definition of Done

Una tarea está terminada cuando:

- El código está en `develop` mediante una Pull Request que ha revisado y aprobado el otro compañero.
- Las peticiones de la tarea están en la colección de Thunder Client y sus tests pasan.
- `Docs/api.md` y el README están actualizados.
- La tarjeta de Trello está en "Hecho".
- Funciona en el ordenador del otro compañero siguiendo solo el README.
- Si cambia la base de datos, se actualiza el script SQL.