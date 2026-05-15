#!/bin/bash

# ============================================
# Sistema de Reportes Urbanos - start.sh
# ============================================

BASE_DIR="$HOME/sistema-reportes"

echo "====================================="
echo "Iniciando Sistema de Reportes..."
echo "====================================="

# ============================================
# EUREKA
# ============================================

echo "[1/6] Iniciando Eureka Server..."

cd "$BASE_DIR/backend/00-eureka-server" || exit
nohup ./mvnw spring-boot:run > eureka.log 2>&1 &

sleep 15

# ============================================
# AUTH SERVICE
# ============================================

echo "[2/6] Iniciando Auth Service..."

cd "$BASE_DIR/backend/01-auth-service" || exit
nohup ./mvnw spring-boot:run > auth.log 2>&1 &

# ============================================
# INCIDENCIAS SERVICE
# ============================================

echo "[3/6] Iniciando Incidencias Service..."

cd "$BASE_DIR/backend/02-incidencias-service" || exit
nohup ./mvnw spring-boot:run > incidencias.log 2>&1 &

# ============================================
# GESTION SERVICE
# ============================================

echo "[4/6] Iniciando Gestion Service..."

cd "$BASE_DIR/backend/03-gestion-service" || exit
nohup ./mvnw spring-boot:run > gestion.log 2>&1 &

# ============================================
# UBICACION SERVICE
# ============================================

echo "[5/6] Iniciando Ubicacion Service..."

cd "$BASE_DIR/backend/04-ubicacion-service" || exit
nohup ./mvnw spring-boot:run > ubicacion.log 2>&1 &

# ============================================
# FRONTEND
# ============================================

echo "[6/6] Iniciando Frontend React..."

cd "$BASE_DIR/frontend/interfaces/interfaces-alejo" || exit
nohup npm run dev -- --host 0.0.0.0 > frontend.log 2>&1 &

# ============================================

echo "====================================="
echo "Servicios iniciados"
echo "====================================="

echo "Puertos:"
echo "Eureka:        8761"
echo "Auth:          8081"
echo "Incidencias:   8082"
echo "Gestion:       8083"
echo "Ubicacion:     8084"
echo "Frontend:      5173"

echo ""
echo "Logs:"
echo "tail -f eureka.log"
echo "tail -f auth.log"
echo "tail -f incidencias.log"
echo "tail -f gestion.log"
echo "tail -f ubicacion.log"
echo "tail -f frontend.log"
