@echo off
echo ========================================
echo ML Service Setup Script
echo ========================================
echo.

echo Step 1: Installing Python dependencies...
pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)
echo.

echo Step 2: Generating synthetic training data...
python generate_data.py
if %errorlevel% neq 0 (
    echo ERROR: Failed to generate data
    pause
    exit /b 1
)
echo.

echo Step 3: Training pronunciation model...
python train_model.py
if %errorlevel% neq 0 (
    echo ERROR: Failed to train model
    pause
    exit /b 1
)
echo.

echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo You can now start the ML API server:
echo   python ml_api.py
echo.
pause
