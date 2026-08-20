# 1. Base Image: Use a lightweight version of Linux with Node 18 pre-installed
FROM node:18-alpine

# 2. Working Directory: Create a folder inside the container to hold our code
WORKDIR /usr/src/app

# 3. Dependency Installation: 
# Copy ONLY package.json first. This is a Docker caching trick!
COPY package*.json ./
RUN npm install

# 4. Copying Source: Copy all our actual code into the container
COPY . .

# 5. Exposed Port: Document that this container listens on port 3000
EXPOSE 3000

# 6. Startup Command: Tell Docker how to start our server
CMD ["node", "src/server.js"]
