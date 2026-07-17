// Gestión de exportación e importación de datos (respaldos)
export class DataManager {
  constructor(onToast) {
    this.onToast = onToast; // Callback para mostrar notificaciones
  }

  exportData() {
    try {
      const dataToExport = {
        version: '1.0',
        exportDate: new Date().toISOString(),
        users: JSON.parse(localStorage.getItem('kloocode-users') || '[]')
      };
      const dataStr = JSON.stringify(dataToExport, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `kloocode-backup-${new Date().getTime()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      this.onToast('Datos descargados correctamente.', 'success');
    } catch (err) {
      console.error('Export failed:', err);
      this.onToast('No se pudo descargar los datos.', 'warning');
    }
  }

  importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.style.display = 'none';

    input.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = () => {
        try {
          const imported = JSON.parse(String(reader.result || '{}'));
          if (!Array.isArray(imported.users)) {
            throw new Error('Formato de archivo inválido');
          }
          
          const confirmed = window.confirm(
            `Se encontraron ${imported.users.length} usuario(s). ¿Deseas importarlos?`
          );
          if (!confirmed) return;

          // Merge users: add new ones or update existing
          const existingUsers = JSON.parse(localStorage.getItem('kloocode-users') || '[]');
          const mergedUsers = [...existingUsers];
          
          imported.users.forEach((importedUser) => {
            const existingIndex = mergedUsers.findIndex((u) => u.id === importedUser.id);
            if (existingIndex >= 0) {
              mergedUsers[existingIndex] = importedUser; // update
            } else {
              mergedUsers.push(importedUser); // add new
            }
          });

          localStorage.setItem('kloocode-users', JSON.stringify(mergedUsers));
          this.onToast(`${imported.users.length} usuario(s) importado(s) correctamente.`, 'success');
        } catch (err) {
          console.error('Import failed:', err);
          this.onToast('El archivo no es válido. Asegúrate de que sea un backup de KlooCode.', 'warning');
        }
      };
      reader.onerror = () => {
        this.onToast('No se pudo leer el archivo.', 'warning');
      };
      reader.readAsText(file);
    });

    document.body.appendChild(input);
    input.click();
    setTimeout(() => input.remove(), 1000);
  }
}
