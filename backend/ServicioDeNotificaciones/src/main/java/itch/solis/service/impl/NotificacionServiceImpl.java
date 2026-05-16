package itch.solis.service.impl;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import itch.solis.dto.NotificacionRequest;
import itch.solis.dto.NotificacionResponse;
import itch.solis.entity.Notificacion;
import itch.solis.mapper.NotificacionMapper;
import itch.solis.repository.NotificacionRepository;
import itch.solis.service.NotificacionService;

@Service
public class NotificacionServiceImpl implements NotificacionService {

    @Autowired
    private NotificacionRepository repository;

    @Override
    public NotificacionResponse crear(NotificacionRequest request) {

        if (request.getUsuarioId() == null) {
            throw new BadRequestException("El usuarioId es obligatorio");
        }

        if (request.getMensaje() == null || request.getMensaje().isBlank()) {
            throw new BadRequestException("El mensaje es obligatorio");
        }

        Notificacion n = NotificacionMapper.toEntity(request);
        return NotificacionMapper.toResponse(repository.save(n));
    }

    @Override
    public List<NotificacionResponse> listar() {
        return repository.findAll()
                .stream()
                .map(NotificacionMapper::toResponse)
                .toList();
    }

    @Override
    public List<NotificacionResponse> listarPorUsuario(Long usuarioId) {
        return repository.findByUsuarioIdOrderByFechaDesc(usuarioId)
                .stream()
                .map(NotificacionMapper::toResponse)
                .toList();
    }

    @Override
    public List<NotificacionResponse> listarNoLeidasPorUsuario(Long usuarioId) {
        return repository.findByUsuarioIdAndLeidaFalseOrderByFechaDesc(usuarioId)
                .stream()
                .map(NotificacionMapper::toResponse)
                .toList();
    }

    @Override
    public List<NotificacionResponse> listarPorReporte(Long reporteId) {
        return repository.findByReporteId(reporteId)
                .stream()
                .map(NotificacionMapper::toResponse)
                .toList();
    }

    @Override
    public List<NotificacionResponse> listarPorIncidencia(Long incidenciaId) {
        return repository.findByIncidenciaId(incidenciaId)
                .stream()
                .map(NotificacionMapper::toResponse)
                .toList();
    }

    @Override
    public NotificacionResponse marcarComoLeida(Long id) {
        Notificacion n = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notificación no encontrada"));

        n.setLeida(true);

        return NotificacionMapper.toResponse(repository.save(n));
    }

    @Override
    public void eliminar(Long id) {
        Notificacion n = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notificación no encontrada"));

        repository.delete(n);
    }
}