package itch.solis.service.impl;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;

import itch.solis.dto.EvidenciaDto;
import itch.solis.dto.external.IncidenciaResponseDto;
import itch.solis.entity.Evidencia;
import itch.solis.mapper.EvidenciaMapper;
import itch.solis.repository.EvidenciaRepository;
import itch.solis.service.EvidenciaService;

@Service
public class EvidenciaServiceImpl implements EvidenciaService {

    private final EvidenciaRepository repository;
    private final RestTemplate restTemplate;

    /*
     * Este nombre debe coincidir con el spring.application.name
     * del servicio de incidencias registrado en Eureka.
     */
    private static final String INCIDENCIAS_URL = "http://incidencias-service/api/incidencias/";

    public EvidenciaServiceImpl(EvidenciaRepository repository, RestTemplate restTemplate) {
        this.repository = repository;
        this.restTemplate = restTemplate;
    }

    @Override
    public List<EvidenciaDto> obtenerTodas() {
        return repository.findAll()
                .stream()
                .map(EvidenciaMapper::mapToDto)
                .toList();
    }

    @Override
    public EvidenciaDto obtenerPorId(Long id) {
        Evidencia evidencia = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Evidencia no encontrada con id: " + id));

        return EvidenciaMapper.mapToDto(evidencia);
    }

    @Override
    public List<EvidenciaDto> obtenerPorIncidenciaId(Long incidenciaId) {
        return repository.findByIncidenciaIdOrderByFechaAsc(incidenciaId)
                .stream()
                .map(EvidenciaMapper::mapToDto)
                .toList();
    }

    @Override
    public EvidenciaDto guardar(EvidenciaDto dto) {
        validarCampos(dto);
        validarIncidenciaExiste(dto.getIncidenciaId());

        Evidencia evidencia = EvidenciaMapper.mapToEntity(dto);
        evidencia.setId(null);
        evidencia.setFecha(LocalDateTime.now());

        Evidencia guardada = repository.save(evidencia);
        return EvidenciaMapper.mapToDto(guardada);
    }

    @Override
    public void eliminar(Long id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("Evidencia no existe con id: " + id);
        }

        repository.deleteById(id);
    }

    private void validarCampos(EvidenciaDto dto) {
        if (dto.getIncidenciaId() == null) {
            throw new BadRequestException("El campo incidenciaId es obligatorio");
        }

        if (dto.getUrlImagen() == null || dto.getUrlImagen().trim().isEmpty()) {
            throw new BadRequestException("El campo urlImagen es obligatorio");
        }

        if (dto.getUrlImagen().length() > 255) {
            throw new BadRequestException("La urlImagen no puede exceder 255 caracteres");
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