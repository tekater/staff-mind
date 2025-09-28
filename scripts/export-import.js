class ExportImportManager {
    constructor() {
        this.API_BASE_URL = '/api';
    }
    
    async exportToExcel() {
        try {
            const response = await fetch(`${this.API_BASE_URL}/export_dishes.php`);
            const blob = await response.blob();
            
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `dishes_${new Date().toISOString().split('T')[0]}.xls`;
            a.click();
            window.URL.revokeObjectURL(url);
            
        } catch (error) {
            console.error('Export error:', error);
            alert('Ошибка при экспорте');
        }
    }
    
    async importFromExcel(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = async (e) => {
                try {
                    const data = new Uint8Array(e.target.result);
                    const workbook = XLSX.read(data, { type: 'array' });
                    const sheet = workbook.Sheets[workbook.SheetNames[0]];
                    const jsonData = XLSX.utils.sheet_to_json(sheet);
                    
                    const importData = jsonData.map(async row => ({
                        title: row['Название'],
                        price: parseFloat(row['Цена']),
                        category_id: await this.getCategoryId(row['Категория']),
                        portions: row['Порции'],
                        restaurant: row['Ресторан']
                    }));
                    
                    const response = await fetch(`${this.API_BASE_URL}/import_dishes.php`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(importData)
                    });
                    
                    const result = await response.json();
                    resolve(result);
                    
                } catch (error) {
                    reject(error);
                }
            };
            
            reader.readAsArrayBuffer(file);
        });
    }
    
    async getCategoryId(categoryName) {
        const categories = await getCategories();
        const category = categories.find(c => c.name === categoryName);
        return category ? category.id : 1;
    }
}