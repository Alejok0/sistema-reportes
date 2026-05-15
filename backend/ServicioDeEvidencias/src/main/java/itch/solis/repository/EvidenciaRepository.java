package itch.solis.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import itch.solis.entity.Evidencia;

public interface EvidenciaRepository extends JpaRepository<Evidencia, Long> {

    List<Evidencia> findByIncidenciaIdOrderByFechaAsc(Long incidenciaId);
}