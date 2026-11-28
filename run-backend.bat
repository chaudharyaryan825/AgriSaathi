@echo off
cd /d "%~dp0backend"
echo Make sure MySQL is running first.
set /p DB_PASSWORD=Enter your MySQL root password: 
set /p DATA_GOV_IN_API_KEY=Enter your data.gov.in API key (press Enter to skip live mandi prices): 
mvn spring-boot:run
pause
