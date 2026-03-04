app.get('/api/articulos/:dato', async (req, res) => {
  const { dato } = req.params;

  try {
    const [rows] = await pool.query(`
      SELECT *,
      CASE 
        WHEN cantidad = 0 THEN 'Agotado'
        WHEN cantidad < stock THEN 'Bajo'
        ELSE 'Alto'
      END AS estado
      FROM articulos
      WHERE producto_name LIKE ? OR codart_id LIKE ?
    `, [`%${dato}%`, `%${dato}%`]);

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error al buscar' });
  }
});