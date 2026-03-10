import React, { useState, useEffect } from "react";
import { calculateMargin } from "./marginCalculator";
import "./MarginForm.css";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export default function MarginForm() {

  const instruments = [
    { name: "NIFTY", lot: 65 },
    { name: "BANKNIFTY", lot: 30 },
    { name: "FINNIFTY", lot: 60 },
    { name: "MIDCPNIFTY", lot: 120 }
  ];

  const [form, setForm] = useState({
    instrument: "NIFTY",
    inputType: "lot",
    lot: 1,
    quantity: 65,
    premium: "",
    brokerage: ""
  });

  const [result, setResult] = useState({
    marginWithoutTax: 0,
    totalCharges: 0,
    marginWithTax: 0,
    brokerage: 0,
    temp: 0
  });

  const [rows, setRows] = useState([]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm({
      ...form,
      [name]: value
    });
  };

  const handleQuantityBlur = () => {

    const selectedInstrument = instruments.find(
      i => i.name === form.instrument
    );

    const lotSize = selectedInstrument.lot;

    const lots = Math.floor(form.quantity / lotSize);

    const finalQuantity = lots * lotSize;

    setForm({
      ...form,
      quantity: finalQuantity,
      lot: lots
    });
  };

  useEffect(() => {

    if (!form.premium || !form.brokerage) {
      setResult({
        marginWithoutTax: 0,
        totalCharges: 0,
        marginWithTax: 0,
        brokerage: 0,
        temp: 0
      });
      return;
    }

    const selectedInstrument = instruments.find(
      i => i.name === form.instrument
    );

    let quantity =
      form.inputType === "lot"
        ? selectedInstrument.lot * form.lot
        : form.quantity;

    const data = {
      premium: Number(form.premium),
      quantity: Number(quantity),
      brokerage: Number(form.brokerage),
      instrument: form.instrument
    };

    const output = calculateMargin(data);

    setResult(output);

  }, [form]);



  // ADD TRADE
const handleAdd = () => {

  if (!result) return;

  const selectedInstrument = instruments.find(
    i => i.name === form.instrument
  );

  const lotSize = selectedInstrument.lot;

  const finalQuantity =
    form.inputType === "lot"
      ? lotSize * form.lot
      : form.quantity;

  const newRow = {
    instrument: form.instrument,
    quantity: finalQuantity,
    premium: form.premium,
    marginWithoutTax: result.marginWithoutTax,
    totalCharges: result.totalCharges,
    marginWithTax: result.marginWithTax,
    brokerage: result.brokerage * result.temp,
    Numberoforder: result.temp
  };

  if (Number(newRow.totalCharges) > 0) {
    setRows((prevRows) => [...prevRows, newRow]);
  }
};



  // DOWNLOAD EXCEL
  const downloadExcel = () => {

    const worksheet = XLSX.utils.json_to_sheet(rows);

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Margins");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array"
    });

    const data = new Blob([excelBuffer], {
      type: "application/octet-stream"
    });

    saveAs(data, "Margin_Report.xlsx");
  };



  return (
    <div className="container" style={{ padding: "40px", fontFamily: "Arial" }}>

      <h2 className="title">Option Margin Calculator</h2>

      <div className="content">
        <div className="card">

          {/* Instrument */}
          <label>Instrument</label>
          <br />
          <select name="instrument" className="input" onChange={handleChange}>
            {instruments.map(i => (
              <option key={i.name} value={i.name}>
                {i.name}
              </option>
            ))}
          </select>

          <br /><br />

          {/* Input Type */}
          <label>Input Type</label>
          <br />
          <select name="inputType" className="input" onChange={handleChange}>
            <option value="lot">Lot Wise</option>
            <option value="quantity">Quantity Wise</option>
          </select>

          <br /><br />

          {/* Lot */}
          {form.inputType === "lot" && (
            <>
              <label>Lots</label>
              <br />
              <input
                type="number"
                name="lot"
                className="input"
                value={form.lot}
                onChange={handleChange}
              />
            </>
          )}

          {/* Quantity */}
          {form.inputType === "quantity" && (
            <>
              <label>Quantity</label>
              <br />
              <input
                type="number"
                name="quantity"
                className="input"
                value={form.quantity}
                onChange={handleChange}
                onBlur={handleQuantityBlur}
              />
            </>
          )}

          <br /><br />

          {/* Premium */}
          <label>Option Premium</label>
          <br />
          <input
            type="number"
            name="premium"
            className="input"
            placeholder="Enter Premium"
            onChange={handleChange}
          />

          <br /><br />

          {/* Brokerage */}
          <label>Brokerage (per order)</label>
          <br />
          <input
            type="number"
            name="brokerage"
            className="input"
            placeholder="Enter Brokerage"
            onChange={handleChange}
          />

          <br /><br />

          <button className="add" onClick={handleAdd}>
            ADD
          </button>

        </div>
      </div>


      {/* RESULT */}

      <div className="resultBox">

        <h3>Result</h3>

        <p>
          Margin Without Taxes: ₹
          {result.marginWithoutTax.toFixed(2)}
        </p>

        <p>
          Total Charges: ₹
          {result.totalCharges.toFixed(2)}
        </p>

        <p>
          Total Margin Required: ₹
          {result.marginWithTax.toFixed(2)}
        </p>

        <p>
          Total Brokerage: ₹
          {(result.brokerage * result.temp).toFixed(2)}
        </p>

        <p>
          Total Number of Orders:
          {result.temp}
        </p>

      </div>



      {/* TABLE */}

      {rows.length > 0 && (

        <div  className="table"style={{ marginTop: "10px" }}>

          <h3>Added Trades</h3>

          <table border="1" className="insidetable" cellPadding="10">

            <thead>
              <tr>
                <th>Instrument</th>
                <th>Quantity</th>
                <th>Option Premium</th>
                <th>Margin Without Tax</th>
                <th>Total Charges</th>
                <th>Total Margin</th>
                <th>Total Brokerage</th>
                <th>Number of Orders</th>
              </tr>
            </thead>

            <tbody>

              {rows.map((row, index) => (

               
                <tr key={index}>
                  <td>{row.instrument}</td>
                  <td>{row.quantity}</td>
                  <td>{row.premium}</td>
                  <td>{row.marginWithoutTax.toFixed(2)}</td>
                  <td>{row.totalCharges.toFixed(2)}</td>
                  <td>{row.marginWithTax.toFixed(2)}</td>
                  <td>{row.brokerage.toFixed(2)}</td>
                  <td>{row.Numberoforder}</td>
                </tr>
                
              ))}

            </tbody>

          </table>

          <br />

          <button className="download" onClick={downloadExcel}>
            Download Excel
          </button>

        </div>

      )}

    </div>
  );
}