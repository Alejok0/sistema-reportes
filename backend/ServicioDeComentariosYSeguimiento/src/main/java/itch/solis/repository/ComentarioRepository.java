package itch.solis.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import itch.solis.entity.Comentario;

public interface ComentarioRepository extends JpaRepository<Comentario, Long> {

    List<Comentario> findByIncidenciaIdOrderByFechaAsc(Long incidenciaId);
}