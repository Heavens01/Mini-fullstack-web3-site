import { createWalletClient, custom, createPublicClient, parseEther, defineChain, formatEther } from "https://esm.sh/viem"
import { abi, contractAddress } from "./constants-js.js"

const connectButton = document.getElementById("connectButton")
const fundButton = document.getElementById("fundButton")
const ethAmount = document.getElementById("ethAmount")
const balanceButton = document.getElementById("balanceButton")
const withdrawButton = document.getElementById("withdrawButton")

let walletClient
let publicClient

async function connect() {
    if (typeof window.ethereum !== "undefined") {
        walletClient = createWalletClient({
            transport: custom(window.ethereum)
        })
        await walletClient.requestAddresses()
        connectButton.innerHTML = "Connected"
    } else {
        connectButton.innerHTML = "Install Metamask"
    }
}

async function fund() {
    const amount = ethAmount.value
    console.log(`Donating ${amount} to this contract...`)

    if (typeof window.ethereum !== "undefined") {
        walletClient = createWalletClient({
            transport: custom(window.ethereum)
        })
        const [connectedAccount] = await walletClient.requestAddresses()
        const currentChain = await getCurrentChain(walletClient)

        publicClient = createPublicClient({
            transport: custom(window.ethereum)
        })
        const { request } = await publicClient.simulateContract({
            address: contractAddress,
            abi: abi,
            functionName: `fund`,
            account: connectedAccount,
            chain: currentChain,
            value: parseEther(amount), // Convert normal decimal to eth decimal, adding the 18 decimals
        })
        const hash = await walletClient.writeContract(request)
        console.log(hash)
    } else {
        connectButton.innerHTML = "Install Metamask"
    }
}

async function getCurrentChain(client) {
    const chainId = await client.getChainId()
    const currentChain = defineChain({
        id: chainId,
        name: "Custom Chain",
        nativeCurrency: {
            name: "Ether",
            symbol: "ETH",
            decimals: 18,
        },
        rpcUrls: {
            defaults: {
                http: ["https://localhost:8545"],
            },
        },
    })
    return currentChain
}

async function getBalance() {
    if (typeof window.ethereum !== "undefined") {
        publicClient = createPublicClient({
            transport: custom(window.ethereum)
        })
        const balance = await publicClient.getBalance({
            address: contractAddress
        })
        console.log(formatEther(balance)) // Convert eth decimal to normal decimal, removing the 18 decimals
    }
}

async function withdraw() {
    console.log(`Withdrawing donated funds...`)
    if (typeof window.ethereum !== "undefined") {
        walletClient = createWalletClient({
            transport: custom(window.ethereum)
        })
        const [connectedAccount] = await walletClient.requestAddresses()
        const currentChain = await getCurrentChain(walletClient)

        publicClient = createPublicClient({
            transport: custom(window.ethereum)
        })
        const { request } = await publicClient.simulateContract({
            address: contractAddress,
            abi: abi,
            functionName: `withdraw`,
            account: connectedAccount,
            chain: currentChain,
        })
        const hash = await walletClient.writeContract(request)
        console.log(hash)
    } else {
        connectButton.innerHTML = "Install Metamask"
    }
}

connectButton.onclick = connect
fundButton.onclick = fund
balanceButton.onclick = getBalance
withdrawButton.onclick = withdraw