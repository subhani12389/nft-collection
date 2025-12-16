# Use Node.js v20 (compatible with Hardhat)
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm install --legacy-peer-deps

# Copy the rest of your project
COPY . .

# Compile Solidity contracts
RUN npx hardhat compile

# Default command: run tests
CMD ["npx", "hardhat", "test"]
