package itch.solis.service.impl;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;

import itch.solis.dto.NotificacionDto;
import itch.solis.dto.external.UsuarioResponseDto;
import itch.solis.entity.Notificacion;
import itch.solis.mapper.NotificacionMapper;
import itch.solis.repository.NotificacionRepository;
import itch.solis.service.NotificacionService;

@Service
public class NotificacionServiceImpl implements NotificacionService {

    private final NotificacionRepository repository;
    private final RestTemplate restTemplate;

    /*
     * Este nombre debe coincidir con:
     * spring.application.name=auth-service
     * del servicio de usuarios.
     */
    private static final String USUARIOS_URL = "http://auth-service/usuarios/";

    public NotificacionServiceImpl(NotificacionRepository repository, RestTemplate restTemplate) {
        this.repository = repository;
        this.restTemplate = restTemplate;
    }

    @Override
    public List<NotificacionDto> obtenerTodas() {
        return repository.findAll()
                .stream()
                .map(NotificacionMapper::mapToDto)
                .toList();
    }

    @Override
    public NotificacionDto obtenerPorId(Long id) {
        Notificacion notificacion = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notificación no encontrada con id: " + id));

        return NotificacionMapper.mapToDto(notificacion);
    }

    @Override
    public List<NotificacionDto> obtenerPorUsuarioId(Long usuarioId) {
        return repository.findByUsuarioIdOrderByFechaDesc(usuarioId)
                .stream()
                .map(NotificacionMapper::mapToDto)
                .toList();
    }

    @Override
    public List<NotificacionDto> obtenerPorUsuarioIdYEstado(Long usuarioId, String estado) {
        return repository.findByUsuarioIdAndEstadoOrderByFechaDesc(usuarioId, estado)
                .stream()
                .map(NotificacionMapper::mapToDto)
                .toList();
    }

    @Override
    public NotificacionDto guardar(NotificacionDto dto) {
        validarCampos(dto);
        validarUsuarioExiste(dto.getUsuarioId());

        Notificacion notificacion = NotificacionMapper.mapToEntity(dto);
        notificacion.setId(null);
        notificacion.setFecha(LocalDateTime.now());

        Notificacion guardada = repository.save(notificacion);
        return NotificacionMapper.mapToDto(guardada);
    }

    @Override
    public NotificacionDto actualizarEstado(Long id, String estado) {
        if (estado == null || estado.trim().isEmpty()) {
            throw new BadRequestException("El estado es obligatorio");
        }

        if (estado.length() > 50) {
            throw new BadRequestException("El estado no puede exceder 50 caracteres");
        }

        Notificacion notificacion = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notificación no encontrada con id: " + id));

        notificacion.setEstado(estado);
        Notificacion actualizada = repository.save(notificacion);

        return NotificacionMapper.mapToDto(actualizada);
    }

    @Override
    public void eliminar(Long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Notificación no existe con id: " + id);
        }

        repository.deleteById(id);
    }

    private void validarCampos(NotificacionDto dto) {
        if (dto.getUsuarioId() == null) {
            throw new BadRequestException("El campo usuarioId es obligatorio");
        }

        if (dto.getMensaje() == null || dto.getMensaje().trim().isEmpty()) {
            throw new BadRequestException("El campo mensaje es obligatorio");
        }

        if (dto.getMensaje().length() > 255) {
            throw new BadRequestException("El mensaje no puede exceder 255 caracteres");
        }

        if (dto.getEstado() == null || dto.getEstado().trim().isEmpty()) {
            throw new BadRequestException("El campo estado es obligatorio");
        }

        if (dto.getEstado().length() > 50) {
            throw new BadRequestException("El estado no puede exceder 50 caracteres");
        }
    }

    private void validarUsuarioExiste(Long usuarioId) {
        try {
            UsuarioResponseDto respuesta = restTemplate.getForObject(
                    USUARIOS_URL + usuarioId,
                    UsuarioResponseDto.class
            );

            if (respuesta == null || respuesta.getId() == null) {
                throw new BadRequestException("El usuario con id " + usuarioId + " no existe");
            }

        } catch (HttpClientErrorException.NotFound e) {
            throw new BadRequestException("El usuario con id " + usuarioId + " no existe");

        } catch (HttpClientErrorException.Unauthorized e) {
            throw new BadRequestException("No autorizado para consultar el servicio de usuarios");

        } catch (HttpClientErrorException e) {
            throw new BadRequestException("Error al validar el usuario. Respuesta del servicio remoto: " + e.getStatusCode());

        } catch (Exception e) {
            throw new BadRequestException("No se pudo establecer comunicación con el servicio de usuarios mediante Eureka");
        }
    }
}