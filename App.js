import { useState } from "react";
import "./App.css";
import scLogo from "./sc-logo.png";

const usersData = [
  {
    name: "Shraddha",
    accounts: [
      { name: "Savings Acc.", number: "XXXX1234", type: "Savings", currency: "USD", balance: 5000, bankingSegment: "Personal Banking" },
      { name: "Checking Acc.", number: "XXXX5678", type: "Checking", currency: "USD", balance: 2300, bankingSegment: "Personal Banking" },
    ],
  },
  {
    name: "Virat",
    accounts: [
      { name: "Wealth Savings", number: "XXXX1111", type: "Savings", currency: "USD", balance: 75000, bankingSegment: "Priority Banking" },
      { name: "Wealth Investment", number: "XXXX3333", type: "Investment", currency: "USD", balance: 120000, bankingSegment: "Priority Banking" },
    ],
  },
];

const transactionsData = [
  { date: "2025-08-01", description: "ATM Withdrawal", debit: 200, credit: "-", balance: 4800 },
  { date: "2025-07-28", description: "Salary Credit", debit: "-", credit: 3000, balance: 5000 },
  { date: "2025-07-20", description: "Utility Bill Payment", debit: 150, credit: "-", balance: 2000 },
  { date: "2025-07-15", description: "Transfer from John", debit: "-", credit: 800, balance: 2150 },
  { date: "2025-07-10", description: "Online Shopping", debit: 120, credit: "-", balance: 1350 },
];

const exchangeRates = {
  USD: { rate: 1, symbol: "$" },
  EUR: { rate: 0.92, symbol: "€" },
  GBP: { rate: 0.79, symbol: "£" },
  INR: { rate: 83, symbol: "₹" },
};

function App() {
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [search, setSearch] = useState("");
  const [bankingType, setBankingType] = useState("Personal Banking");
  const [currency, setCurrency] = useState({});
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [currentUser, setCurrentUser] = useState(usersData[0]);

  const filteredAccounts = currentUser.accounts
    .filter(acc => acc.bankingSegment === bankingType)
    .filter(acc => acc.name.toLowerCase().includes(search.toLowerCase()));

  const filteredTransactions = () => {
    return transactionsData.filter(t => {
      const txDate = new Date(t.date);
      const from = fromDate ? new Date(fromDate) : null;
      const to = toDate ? new Date(toDate) : null;
      return (!from || txDate >= from) && (!to || txDate <= to);
    });
  };

  const handleDownload = (type) => {
    let content = "Date,Description,Debit,Credit,Balance\n";
    filteredTransactions().forEach(t => {
      content += `${t.date},${t.description},${t.debit},${t.credit},${t.balance}\n`;
    });
    const blob = new Blob([content], { type: type === "pdf" ? "application/pdf" : "text/csv" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = type === "pdf" ? "statement.pdf" : "statement.csv";
    link.click();
  };

  const switchUser = (user) => {
    setCurrentUser(user);
    setSelectedAccount(null);
  };

  return (
    <div className="app">
      <div className="background-effects">
        <div className="background-image"></div>
        <div className="background-overlay"></div>
      </div>

      <header className="header">
        <div className="header-left">
          <img src={scLogo} alt="Standard Chartered" className="logo" />
          <select value={bankingType} onChange={(e) => setBankingType(e.target.value)} className="banking-dropdown">
            <option>Priority Banking</option>
            <option>Personal Banking</option>
            <option>NRI Banking</option>
            <option>Business Banking</option>
          </select>
        </div>
        <div className="header-right">
          <select className="country-dropdown">
            <option>India</option>
            <option>USA</option>
            <option>UK</option>
            <option>Singapore</option>
          </select>
          <input
            type="text"
            placeholder="Search account..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-bar"
          />
          <div className="profile">
            <div className="avatar">{currentUser.name[0]}</div>
            <span className="username">{currentUser.name}</span>
            <select className="user-switcher" onChange={(e) => switchUser(usersData[e.target.value])}>
              {usersData.map((u, idx) => (
                <option key={idx} value={idx}>{u.name}</option>
              ))}
            </select>
          </div>
        </div>
      </header>

      <div className="account-overview">
        <h2>Account Position</h2>
        <table>
          <thead>
            <tr>
              <th>Account Name</th>
              <th>Account No.</th>
              <th>Type</th>
              <th>Currency</th>
              <th>Balance</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredAccounts.map((acc, index) => (
              <tr key={index}>
                <td>{acc.name}</td>
                <td>{acc.number}</td>
                <td>{acc.type}</td>
                <td>
                  <select
                    value={currency[acc.number] || acc.currency}
                    onChange={(e) =>
                      setCurrency({ ...currency, [acc.number]: e.target.value })
                    }
                  >
                    {Object.keys(exchangeRates).map(cur => (
                      <option key={cur}>{cur}</option>
                    ))}
                  </select>
                </td>
                <td>
                  {exchangeRates[currency[acc.number] || acc.currency].symbol}
                  {(acc.balance * exchangeRates[currency[acc.number] || acc.currency].rate).toLocaleString()}
                </td>
                <td>
                  <button onClick={() => setSelectedAccount(acc)}>View Transactions</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="transactions">
        <h2>Transactions</h2>
        {selectedAccount ? (
          <>
            <div className="top-bar">
              <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} /> to
              <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
              <button onClick={() => { setFromDate(""); setToDate(""); }}>Clear Dates</button>
              <button onClick={() => handleDownload("csv")}>Download CSV</button>
              <button onClick={() => handleDownload("pdf")}>Download PDF</button>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Debit</th>
                  <th>Credit</th>
                  <th>Balance</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions().length > 0 ? (
                  filteredTransactions().map((t, index) => (
                    <tr key={index}>
                      <td>{t.date}</td>
                      <td>{t.description}</td>
                      <td>{t.debit !== "-" ? `$${t.debit}` : "-"}</td>
                      <td>{t.credit !== "-" ? `$${t.credit}` : "-"}</td>
                      <td>{`$${t.balance}`}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" style={{ color: "gray", fontStyle: "italic" }}>
                      No transactions found for the selected date range.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </>
        ) : (
          <p style={{ color: "gray", fontStyle: "italic" }}>
            Select an account to view transactions.
          </p>
        )}
      </div>
    </div>
  );
}

export default App;
