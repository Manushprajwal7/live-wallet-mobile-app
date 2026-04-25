# Polygon Amoy Testnet Migration

Your LiveWallet system has been migrated to use the **Polygon Amoy Testnet**.

## Network Configuration

- **Network Name**: Polygon Amoy Testnet
- **RPC URL**: `https://rpc-amoy.polygon.technology`
- **Chain ID**: `80002`
- **Currency**: `MATIC`
- **Block Explorer**: `https://amoy.polygonscan.com`

## Environment Variables (.env)

Ensure these are updated:
```env
EXPO_PUBLIC_POLYGONSCAN_BASE=https://amoy.polygonscan.com
POLYGON_RPC_URL=https://rpc-amoy.polygon.technology
CONTRACT_ADDRESS=0x... (Your redeployed contract address)
```

## Faucet (Getting Test MATIC)

To run transactions on the Amoy testnet, you need test MATIC. 
1. Go to the [Polygon Faucet](https://faucet.polygon.technology/).
2. Select **Amoy Testnet**.
3. Paste your admin wallet address: `0xF9b1C7AC9AdD90eb7c6ac64473C3A10C5487125A`.
4. Click **Submit**.

## Security & Safety

- All blockchain explorer links in the app now point to `amoy.polygonscan.com`.
- The system defaults to the Amoy RPC URL if none is provided.
- **IMPORTANT**: Never use mainnet private keys for testnet development.

## Deployment

To deploy your contract to Amoy:
1. Compile your contract.
2. Update the bytecode in `blockchain/deploy.ts`.
3. Run the deployment script.
