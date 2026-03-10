import os
import sys
import subprocess

if __name__ == "__main__":
    venv_python = os.path.abspath(os.path.join(os.path.dirname(__file__), ".venv", "Scripts", "python.exe"))
    # If the current executable doesn't match the venv, and venv exists, relaunch
    if os.path.exists(venv_python) and sys.executable.lower() != venv_python.lower():
        print(f"🚀 Auto-correcting Python executable to {venv_python}...")
        sys.exit(subprocess.call([venv_python] + sys.argv))

    import uvicorn
    uvicorn.run("app.main:app", reload=True, reload_dirs=[os.path.dirname(__file__)])