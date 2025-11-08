import { ethers } from "ethers";
import FactoryABI from "./abi/JanaSewaFactory.json";

const FACTORY_ADDRESS = "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0"; // your deployed address
const RPC_URL = "http://127.0.0.1:8545";

export async function getFactoryContract() {
  const provider = new ethers.JsonRpcProvider(RPC_URL);
  const signer = provider.getSigner(0); // first account from local node
  return new ethers.Contract(FACTORY_ADDRESS, FactoryABI.abi, signer);
}

export async function getAllCampaigns() {
  const factory = await getFactoryContract();
  const campaigns = await factory.getAllCampaigns();
  return campaigns;
}
