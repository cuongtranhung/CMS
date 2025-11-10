import * as signalR from '@microsoft/signalr'

const SIGNALR_HUB_URL = import.meta.env.VITE_SIGNALR_HUB_URL || 'http://localhost:5000/hubs'

class SignalRService {
  private connection: signalR.HubConnection | null = null

  async connect(hubName: string) {
    this.connection = new signalR.HubConnectionBuilder()
      .withUrl(`${SIGNALR_HUB_URL}/${hubName}`)
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Information)
      .build()

    try {
      await this.connection.start()
      console.log(`Connected to ${hubName} hub`)
    } catch (err) {
      console.error('Error connecting to SignalR hub:', err)
    }
  }

  on(eventName: string, callback: (...args: any[]) => void) {
    if (this.connection) {
      this.connection.on(eventName, callback)
    }
  }

  off(eventName: string) {
    if (this.connection) {
      this.connection.off(eventName)
    }
  }

  async disconnect() {
    if (this.connection) {
      await this.connection.stop()
      console.log('Disconnected from SignalR hub')
    }
  }
}

export const signalRService = new SignalRService()
