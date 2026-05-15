package itch.solis.service.impl;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;

import itch.solis.dto.ComentarioDto;
import itch.solis.dto.external.IncidenciaResponseDto;
import itch.solis.dto.external.UsuarioResponseDto;
import itch.solis.entity.Comentario;
import itch.solis.mapper.ComentarioMapper;
import itch.solis.repository.ComentarioRepository;
import itch.solis.service.ComentarioService;

@Service
public class ComentarioServiceImpl implements ComentarioService {

    private final ComentarioRepository repository;
    private final RestTemplate restTemplate;

    /*
     * IMPORTANTE:
     * Estos nombres deben coincidir exactamente con spring.application.name
     * de cada microservicio registrado en Eureka.
     */
    private static final String USUARIOS_URL = "http://auth-service/usuarios/";
    private static final String INCIDENCIAS_URL = "http://incidencias-service/api/incidencias/";

    public ComentarioServiceImpl(ComentarioRepository repository, RestTemplate restTemplate) {
        this.repository = repository;
        this.restTemplate = restTemplate;
    }

    @Override
    public List<ComentarioDto> obtenerTodos() {
        return repository.findAll()
                .stream()
                .map(ComentarioMapper::mapToDto)
                .toList();
    }

    @Override
    public ComentarioDto obtenerPorId(Long id) {
        Comentario comentario = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Comentario no encontrado con id: " + id));

        return ComentarioMapper.mapToDto(comentario);
    }

    @Override
    public List<ComentarioDto> obtenerPorIncidenciaId(Long incidenciaId) {
        return repository.findByIncidenciaIdOrderByFechaAsc(incidenciaId)
                .stream()
                .map(ComentarioMapper::mapToDto)
                .toList();
    }

    @Override
    public ComentarioDto guardar(ComentarioDto dto) {
        validarCampos(dto);

        validarUsuarioExiste(dto.getUsuarioId());
        validarIncidenciaExiste(dto.getIncidenciaId());

        Comentario comentario = ComentarioMapper.mapToEntity(dto);
        comentario.setId(null);
        comentario.setFecha(LocalDateTime.now());

        Comentario guardado = repository.save(comentario);
        return ComentarioMapper.mapToDto(guardado);
    }

    @Override
    public void eliminar(Long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Comentario no existe con id: " + id);
        }

        repository.deleteById(id);
    }

    private void validarCampos(ComentarioDto dto) {
        if (dto.getIncidenciaId() == null) {
            throw new BadRequestException("El campo incidenciaId es obligatorio");
        }

        if (dto.getUsuarioId() == null) {
            throw new BadRequestException("El campo usuarioId es obligatorio");
        }

        if (dto.getMensaje() == null || dto.getMensaje().trim().isEmpty()) {
            throw new BadRequestException("El campo mensaje es obligatorio");
        }

        if (dto.getMensaje().length() > 255) {
            throw new BadRequestException("El mensaje no puede exceder 255 caracteres");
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

    private void validarIncidenciaExiste(Long incidenciaId) {
        try {
            IncidenciaResponseDto respuesta = restTemplate.getForObject(
                    INCIDENCIAS_URL + incidenciaId,
                    IncidenciaResponseDto.class
            );

            if (respuesta == null || respuesta.getId() == null) {
                throw new BadRequestException("La incidencia con id " + incidenciaId + " no existe");
            }

        } catch (HttpClientErrorException.NotFound e) {
            throw new BadRequestException("La incidencia con id " + incidenciaId + " no existe");

        } catch (HttpClientErrorException e) {
            throw new BadRequestException("Error al validar la incidencia. Respuesta del servicio remoto: " + e.getStatusCode());

        } catch (Exception e) {
            throw new BadRequestException("No se pudo establecer comunicación con el servicio de incidencias mediante Eureka");
        }
    }
}