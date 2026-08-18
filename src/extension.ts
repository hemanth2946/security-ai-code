import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
  const provider = new ChatViewProvider(context.extensionUri);

  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(
      ChatViewProvider.viewType,
      provider
    )
  );
}

class ChatViewProvider implements vscode.WebviewViewProvider {
  public static readonly viewType = 'securityAiCode.chatView';

  constructor(private readonly extensionUri: vscode.Uri) {}

  resolveWebviewView(webviewView: vscode.WebviewView) {
    webviewView.webview.options = {
      enableScripts: true,
    };

    webviewView.webview.html = this.getHtml();

    webviewView.webview.onDidReceiveMessage((message) => {
      if (message.type === 'sendMessage') {
        webviewView.webview.postMessage({
          type: 'reply',
          text: `Echo: ${message.text} (not connected to backend yet)`,
        });
      }
    });
  }

  private getHtml(): string {
    return /* html */ `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body {
              font-family: var(--vscode-font-family);
              color: var(--vscode-foreground);
              background: var(--vscode-editor-background);
              padding: 0;
              margin: 0;
              display: flex;
              flex-direction: column;
              height: 100vh;
            }
            #messages {
              flex: 1;
              overflow-y: auto;
              padding: 12px;
            }
            #inputBar {
              display: flex;
              padding: 8px;
              border-top: 1px solid var(--vscode-panel-border);
            }
            textarea {
              flex: 1;
              resize: none;
              background: var(--vscode-input-background);
              color: var(--vscode-input-foreground);
              border: 1px solid var(--vscode-input-border);
              border-radius: 4px;
              padding: 6px;
            }
            button {
              margin-left: 6px;
              background: var(--vscode-button-background);
              color: var(--vscode-button-foreground);
              border: none;
              border-radius: 4px;
              padding: 0 12px;
              cursor: pointer;
            }
          </style>
        </head>
        <body>
          <div id="emptyState" style="flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding:24px; color: var(--vscode-descriptionForeground);">
            <div style="font-size:40px; margin-bottom:12px;">🛡️</div>
            <div style="font-size:14px; line-height:1.5;">Ask me anything about your code.<br/>I'm not connected to a backend yet — this is a UI preview.</div>
          </div>
          <div id="tipCard" style="margin:8px 12px; padding:10px 12px; border:1px solid var(--vscode-panel-border); border-radius:6px; background: var(--vscode-editorWidget-background); display:flex; justify-content:space-between; align-items:flex-start; font-size:12px; color: var(--vscode-descriptionForeground);">
            <div>More features are coming soon — file context, edits, and terminal access.</div>
            <button id="closeTip" style="background:transparent; border:none; color: var(--vscode-descriptionForeground); cursor:pointer; font-size:14px; margin-left:8px; padding:0;">×</button>
          </div>
          <div id="messages"></div>
          <div id="inputBar">
            <textarea id="input" rows="2" placeholder="Type your message..."></textarea>
            <button id="sendBtn">Send</button>
          </div>

          <script>
            const vscode = acquireVsCodeApi();
            const messages = document.getElementById('messages');
            const input = document.getElementById('input');
            const sendBtn = document.getElementById('sendBtn');
            const emptyState = document.getElementById('emptyState');
            const tipCard = document.getElementById('tipCard');
            const closeTip = document.getElementById('closeTip');

            closeTip.addEventListener('click', () => {
              tipCard.style.display = 'none';
            });

            function addMessage(text, from) {
              if (emptyState) { emptyState.style.display = 'none'; }
              const div = document.createElement('div');
              div.textContent = (from === 'user' ? 'You: ' : 'AI: ') + text;
              div.style.marginBottom = '8px';
              messages.appendChild(div);
              messages.scrollTop = messages.scrollHeight;
            }

            sendBtn.addEventListener('click', () => {
              const text = input.value.trim();
              if (!text) return;
              addMessage(text, 'user');
              vscode.postMessage({ type: 'sendMessage', text });
              input.value = '';
            });

            window.addEventListener('message', (event) => {
              const message = event.data;
              if (message.type === 'reply') {
                addMessage(message.text, 'ai');
              }
            });
          </script>
        </body>
      </html>
    `;
  }
}

export function deactivate() {}
