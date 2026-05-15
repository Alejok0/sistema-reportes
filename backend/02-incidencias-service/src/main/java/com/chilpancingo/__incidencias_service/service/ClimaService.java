package com.chilpancingo.__incidencias_service.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;

import java.io.*;
import java.net.URL;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.zip.GZIPInputStream;

@Service
public class ClimaService {

    private static final String URL_CONAGUA =
            "https://smn.conagua.gob.mx/tools/GUI/webservices/?method=1";

    public List<Map<String, Object>> obtenerClima() {
        try {
            // descargar
            URL url = new URL(URL_CONAGUA);
            InputStream input = url.openStream();

            // descomprimir
            GZIPInputStream gzip = new GZIPInputStream(input);
            BufferedReader reader = new BufferedReader(new InputStreamReader(gzip));

            String json = reader.lines().collect(Collectors.joining());

            // parsear
            ObjectMapper mapper = new ObjectMapper();
            List<Map<String, Object>> data =
                    mapper.readValue(json, new TypeReference<>() {});

            // filtrar Chilpancingo
            return data.stream()
                    .filter(d ->
                            "Guerrero".equals(d.get("nes")) &&
                            "Chilpancingo de los Bravo".equals(d.get("nmun"))
                    )
                    .map(d -> Map.of(
                            "dia", d.get("ndia"),
                            "tmax", d.get("tmax"),
                            "tmin", d.get("tmin"),
                            "cielo", d.get("desciel")
                    ))
                    .collect(Collectors.toList());

        } catch (Exception e) {
            throw new RuntimeException("Error obteniendo clima", e);
        }
    }
}