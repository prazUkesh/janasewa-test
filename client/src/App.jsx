// App.jsx
import React, { useEffect, useState } from "react";
import { ethers } from "ethers";
import FactoryABI from "./abi/JanaSewaFactory.json";
import CampaignABI from "./abi/JanaSewa.json";

const FACTORY_ADDRESS = "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0";
const RPC_URL = "http://127.0.0.1:8545";

function App() {
  const [campaigns, setCampaigns] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", goal: "", duration: "" });
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [connectedAddress, setConnectedAddress] = useState("");

  // Initialize provider & signer
  useEffect(() => {
    const init = async () => {
      try {
        const p = new ethers.JsonRpcProvider(RPC_URL);
        const s = p.getSigner(0);
        const addr = await s.getAddress();
        setProvider(p);
        setSigner(s);
        setConnectedAddress(addr);
        await fetchCampaigns(p, s);
      } catch (err) {
        console.error("Error initializing provider:", err);
      }
    };
    init();
  }, []);

  // Fetch campaigns from factory
  const fetchCampaigns = async (p, s) => {
    try {
      const factory = new ethers.Contract(FACTORY_ADDRESS, FactoryABI.abi, s);
      const all = await factory.getAllCampaigns();
      setCampaigns(all);
    } catch (err) {
      console.error("Error fetching campaigns:", err);
    }
  };

  // Create a new campaign
  const handleCreateCampaign = async (e) => {
    e.preventDefault();
    if (!form.name || !form.description || !form.goal || !form.duration) {
      return alert("Please fill all fields");
    }

    try {
      const factory = new ethers.Contract(FACTORY_ADDRESS, FactoryABI.abi, signer);
      console.log("Creating campaign with:", form);

      const tx = await factory.createCampaign(
        form.name,
        form.description,
        ethers.parseEther(form.goal.toString()),
        parseInt(form.duration)
      );

      await tx.wait();
      console.log("Campaign created successfully!");

      // Refresh campaigns
      await fetchCampaigns(provider, signer);

      setForm({ name: "", description: "", goal: "", duration: "" });
      setShowForm(false);
    } catch (err) {
      console.error("Create campaign failed:", err);
      alert("Failed to create campaign. Check console for details.");
    }
  };

  // Donate to a campaign
  const handleDonate = async (campaign) => {
    const amount = prompt("Enter amount in ETH to donate:");
    if (!amount) return;

    try {
      const campaignContract = new ethers.Contract(campaign.CampaignAddress, CampaignABI.abi, signer);
      const tx = await campaignContract.fund(0, { value: ethers.parseEther(amount.toString()) }); // assuming tier 0
      await tx.wait();
      alert("Donation successful!");
    } catch (err) {
      console.error("Donation failed:", err);
      alert("Donation failed. Check console.");
    }
  };

  // Owner-only actions
  const handleWithdraw = async (campaign) => {
    try {
      const campaignContract = new ethers.Contract(campaign.CampaignAddress, CampaignABI.abi, signer);
      await campaignContract.withdraw();
      alert("Withdraw successful!");
    } catch (err) {
      console.error("Withdraw failed:", err);
      alert("Withdraw failed. Check console.");
    }
  };

  const handlePause = async (campaign) => {
    try {
      const campaignContract = new ethers.Contract(campaign.CampaignAddress, CampaignABI.abi, signer);
      await campaignContract.togglePause();
      alert("Pause/Resume toggled!");
    } catch (err) {
      console.error("Pause failed:", err);
      alert("Pause failed. Check console.");
    }
  };

  const handleCheckBalance = async (campaign) => {
    try {
      const campaignContract = new ethers.Contract(campaign.CampaignAddress, CampaignABI.abi, provider);
      const balance = await campaignContract.checkFundBalance();
      alert(`Campaign balance: ${ethers.formatEther(balance)} ETH`);
    } catch (err) {
      console.error("Check balance failed:", err);
      alert("Failed to check balance. See console.");
    }
  };

  // Form input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  return (
    <div style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>📢 JanaSewa Campaigns</h1>
      <p>Connected Address: {connectedAddress}</p>

      <button onClick={() => setShowForm(!showForm)}>
        {showForm ? "Close Form" : "Create New Campaign"}
      </button>

      {showForm && (
        <form
          onSubmit={handleCreateCampaign}
          style={{ margin: "1rem 0", border: "1px solid #ddd", padding: "1rem" }}
        >
          <div>
            <label>Name:</label><br />
            <input type="text" name="name" value={form.name} onChange={handleInputChange} />
          </div>
          <div>
            <label>Description:</label><br />
            <textarea name="description" value={form.description} onChange={handleInputChange} rows="3" />
          </div>
          <div>
            <label>Goal (ETH):</label><br />
            <input type="number" name="goal" value={form.goal} onChange={handleInputChange} />
          </div>
          <div>
            <label>Duration (days):</label><br />
            <input type="number" name="duration" value={form.duration} onChange={handleInputChange} />
          </div>
          <button type="submit" style={{ marginTop: "1rem" }}>Create Campaign</button>
        </form>
      )}

      <div>
        {campaigns.length === 0 ? (
          <p>No campaigns yet.</p>
        ) : (
          campaigns.map((c, i) => (
            <div
              key={i}
              style={{
                border: "1px solid #ccc",
                padding: "1rem",
                marginBottom: "1rem",
                borderRadius: "8px",
              }}
            >
              <h3>{c.name}</h3>
              <p>{c.description}</p>
              <p><b>Owner:</b> {c.owner}</p>

              {connectedAddress !== c.owner ? (
                <button onClick={() => handleDonate(c)}>💸 Donate</button>
              ) : (
                <>
                  <button onClick={() => handleWithdraw(c)}>💰 Withdraw</button>
                  <button onClick={() => handlePause(c)}>⏸ Pause/Resume</button>
                  <button onClick={() => handleCheckBalance(c)}>💵 Check Balance</button>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;
