app.put('/api/articulos/:id/agregar', async (req, res) => {
  const { id } = req.params;
  const { cantidad } = req.body;

  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    // Actualizar cantidad en la tabla articulos
    await conn.query(
      'UPDATE articulos SET cantidad = cantidad + ? WHERE codart_id = ?',
      [cantidad, id]
    );

    // Registrar movimiento
    await conn.query(
      'INSERT INTO movimientos (articulo_id, tipo, cantidad) VALUES (?, ?, ?)',
      [id, 'Ingreso', cantidad]
    );

    await conn.commit();
    res.json({ message: 'Cantidad agregada correctamente' });

  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ message: 'Error al agregar cantidad' });
  } finally {
    conn.release();
  }
});