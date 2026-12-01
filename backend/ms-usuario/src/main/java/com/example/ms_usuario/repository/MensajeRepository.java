package com.example.ms_usuario.repository;

import com.example.ms_usuario.model.Mensaje;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MensajeRepository extends JpaRepository<Mensaje, Integer> {

    List<Mensaje> findAllByOrderByFechaDesc();
}
