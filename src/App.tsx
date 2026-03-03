import React, { useState } from "react";
import axios from "axios";
import {
  Layout,
  Input,
  Button,
  Card,
  Typography,
  Row,
  Col,
  Spin,
  message,
  Divider,
  Tag,
  ConfigProvider,
} from "antd";
import {
  RobotOutlined,
  SendOutlined,
  CheckCircleTwoTone,
} from "@ant-design/icons";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import remarkGfm from "remark-gfm";
import "./App.css"; // Ensure your CSS is imported!

const { Header, Content } = Layout;
const { TextArea } = Input;
const { Title, Text } = Typography;

interface PTCFData {
  Persona: string;
  Task: string;
  Context: string;
  Format: string;
}

const API_ENDPOINT = "https://groqprompt.netlify.app/api/ai";

export default function App() {
  const [rawPrompt, setRawPrompt] = useState<string>("");
  const [isConverting, setIsConverting] = useState<boolean>(false);
  const [isExecuting, setIsExecuting] = useState<boolean>(false);
  const [ptcfData, setPtcfData] = useState<PTCFData | null>(null);
  const [finalResult, setFinalResult] = useState<string>("");

  const handleConvert = async () => {
    if (!rawPrompt.trim()) {
      message.warning({
        content: "Please enter a prompt first ✨",
        style: { fontFamily: "Lexend Deca" },
      });
      return;
    }

    setIsConverting(true);
    setPtcfData(null);
    setFinalResult("");

    const converterPrompt = `
      Analyze the following user prompt and break it down into the PTCF framework.
      Return STRICTLY a JSON object with the exact keys: "Persona", "Task", "Context", "Format". 
      If a field is missing, infer the best default or write "Not specified". Do not include any other text outside the JSON.
      
      User Prompt: "${rawPrompt}"
    `;

    try {
      const response = await axios.post(API_ENDPOINT, {
        prompt: converterPrompt,
      });
      const resultText = response.data.result || response.data;

      const jsonMatch = resultText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsedData = JSON.parse(jsonMatch[0]) as PTCFData;
        setPtcfData(parsedData);
        message.success({
          content: "Magic! Prompt converted perfectly. 🪄",
          style: { fontFamily: "Lexend Deca" },
        });
        handleExecute(parsedData);
      } else {
        throw new Error("Could not parse JSON from the AI response.");
      }
    } catch (error) {
      console.error(error);
      message.error({
        content: "Oops! Failed to convert prompt.",
        style: { fontFamily: "Lexend Deca" },
      });
      setIsConverting(false);
    }
  };

  const handleExecute = async (ptcf: PTCFData) => {
    setIsExecuting(true);

    const optimizedPrompt = `
      Act as: ${ptcf.Persona}
      Task: ${ptcf.Task}
      Context: ${ptcf.Context}
      Format: ${ptcf.Format}
      
      Please execute the task above strictly following the provided context and format.
    `;

    try {
      const response = await axios.post(API_ENDPOINT, {
        prompt: optimizedPrompt,
      });
      const resultText = response.data.result || response.data;
      setFinalResult(resultText);
      message.success({
        content: "All done! Here is your result. 🎉",
        style: { fontFamily: "Lexend Deca" },
      });
    } catch (error) {
      console.error(error);
      message.error({
        content: "Oh no, failed to execute the structured prompt.",
        style: { fontFamily: "Lexend Deca" },
      });
    } finally {
      setIsExecuting(false);
      setIsConverting(false);
    }
  };

  // Card styles for the "cozy/wow" effect
  const cardStyle = {
    borderRadius: "24px",
    boxShadow: "0 12px 36px rgba(255, 107, 129, 0.08)",
    border: "none",
    height: "100%",
  };

  return (
    // ConfigProvider injects our Lexend Deca font and a warm Coral/Pink primary color into all AntD components
    <ConfigProvider
      theme={{
        token: {
          fontFamily: "'Lexend Deca', sans-serif",
          colorPrimary: "#ff6b81", // Warm coral/pink
          borderRadius: 12, // Softer buttons and inputs
          colorTextBase: "#4a4a4a",
        },
      }}
    >
      <Layout className="cozy-layout">
        <Header className="cozy-header">
          <Title
            level={2}
            style={{ color: "#ff6b81", margin: 0, fontWeight: 700 }}
          >
            <RobotOutlined style={{ marginRight: 12, color: "#ffa502" }} />
            PTCF Optimizer
          </Title>
        </Header>

        <Content
          style={{
            padding: "0 40px 60px",
            maxWidth: "1100px",
            margin: "0 auto",
            width: "100%",
          }}
        >
          {/* Input Section */}
          <Card
            style={{ ...cardStyle, marginBottom: 30 }}
            bodyStyle={{ padding: "32px" }}
          >
            <Title level={4} style={{ marginTop: 0, color: "#2f3542" }}>
              1. What do you need help with?
            </Title>
            <Text
              type="secondary"
              style={{ display: "block", marginBottom: 16 }}
            >
              Type your raw idea here. We'll structure it like a pro and get the
              best answer.
            </Text>
            <TextArea
              rows={4}
              placeholder="E.g., Write a cozy blog post about making the perfect cup of coffee. Make it friendly for beginners and use bullet points..."
              value={rawPrompt}
              onChange={(e) => setRawPrompt(e.target.value)}
              disabled={isConverting || isExecuting}
              style={{
                fontSize: "16px",
                padding: "16px",
                backgroundColor: "#fefefe",
                borderRadius: "16px",
              }}
            />
            <Button
              type="primary"
              icon={<SendOutlined />}
              onClick={handleConvert}
              loading={isConverting}
              style={{
                marginTop: 20,
                height: "50px",
                padding: "0 30px",
                fontSize: "16px",
                fontWeight: 600,
                borderRadius: "25px",
                boxShadow: "0 4px 14px rgba(255, 107, 129, 0.4)",
              }}
            >
              Enhance & Generate
            </Button>
          </Card>

          <Row gutter={[30, 30]}>
            {/* PTCF Conversion Results Section */}
            <Col xs={24} md={10}>
              <Card style={{ ...cardStyle }} bodyStyle={{ padding: "32px" }}>
                <Title level={4} style={{ marginTop: 0, color: "#2f3542" }}>
                  2. Structured Breakdown
                </Title>
                <Text
                  type="secondary"
                  style={{ display: "block", marginBottom: 24 }}
                >
                  How the AI understands your request:
                </Text>

                {!ptcfData && !isConverting && (
                  <div
                    style={{
                      textAlign: "center",
                      padding: "40px 0",
                      color: "#ccc",
                    }}
                  >
                    <RobotOutlined style={{ fontSize: 40, marginBottom: 16 }} />
                    <p>Waiting for your prompt...</p>
                  </div>
                )}

                {isConverting && !ptcfData && (
                  <div style={{ textAlign: "center", padding: "60px 0" }}>
                    <Spin size="large" />
                    <p
                      style={{
                        marginTop: 16,
                        color: "#ff6b81",
                        fontWeight: 500,
                      }}
                    >
                      Analyzing framework...
                    </p>
                  </div>
                )}

                {ptcfData && (
                  <div
                    style={{
                      background: "#fffafb",
                      padding: "20px",
                      borderRadius: "16px",
                    }}
                  >
                    <div style={{ marginBottom: 16 }}>
                      <Tag
                        color="#ff7f50"
                        style={{ borderRadius: 12, padding: "2px 10px" }}
                      >
                        Persona
                      </Tag>
                      <Text
                        strong
                        style={{
                          display: "block",
                          marginTop: 8,
                          fontSize: "15px",
                        }}
                      >
                        {ptcfData.Persona}
                      </Text>
                    </div>
                    <Divider
                      style={{ margin: "16px 0", borderColor: "#fde2e4" }}
                    />
                    <div style={{ marginBottom: 16 }}>
                      <Tag
                        color="#70a1ff"
                        style={{ borderRadius: 12, padding: "2px 10px" }}
                      >
                        Task
                      </Tag>
                      <Text
                        strong
                        style={{
                          display: "block",
                          marginTop: 8,
                          fontSize: "15px",
                        }}
                      >
                        {ptcfData.Task}
                      </Text>
                    </div>
                    <Divider
                      style={{ margin: "16px 0", borderColor: "#fde2e4" }}
                    />
                    <div style={{ marginBottom: 16 }}>
                      <Tag
                        color="#2ed573"
                        style={{ borderRadius: 12, padding: "2px 10px" }}
                      >
                        Context
                      </Tag>
                      <Text
                        strong
                        style={{
                          display: "block",
                          marginTop: 8,
                          fontSize: "15px",
                        }}
                      >
                        {ptcfData.Context}
                      </Text>
                    </div>
                    <Divider
                      style={{ margin: "16px 0", borderColor: "#fde2e4" }}
                    />
                    <div>
                      <Tag
                        color="#9c88ff"
                        style={{ borderRadius: 12, padding: "2px 10px" }}
                      >
                        Format
                      </Tag>
                      <Text
                        strong
                        style={{
                          display: "block",
                          marginTop: 8,
                          fontSize: "15px",
                        }}
                      >
                        {ptcfData.Format}
                      </Text>
                    </div>
                  </div>
                )}
              </Card>
            </Col>

            {/* Final Executed Result Section */}
            <Col xs={24} md={14}>
              <Card
                style={{ ...cardStyle }}
                bodyStyle={{
                  padding: "32px",
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <Title
                  level={4}
                  style={{
                    marginTop: 0,
                    color: "#2f3542",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  3. Final Result{" "}
                  <CheckCircleTwoTone
                    twoToneColor="#2ed573"
                    style={{ marginLeft: 8 }}
                  />
                </Title>

                {!finalResult && !isExecuting && (
                  <div
                    style={{
                      flex: 1,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#ccc",
                    }}
                  >
                    <p>Your polished content will appear here.</p>
                  </div>
                )}

                {isExecuting && (
                  <div
                    style={{
                      flex: 1,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Spin size="large" />
                    <p
                      style={{
                        marginTop: 16,
                        color: "#ff6b81",
                        fontWeight: 500,
                      }}
                    >
                      Crafting your response...
                    </p>
                  </div>
                )}

                {finalResult && (
                  <div
                    className="markdown-container"
                    style={{
                      overflowY: "auto",
                      maxHeight: "60vh",
                      paddingRight: "16px",
                      flex: 1,
                    }}
                  >
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      rehypePlugins={[rehypeRaw]}
                    >
                      {finalResult}
                    </ReactMarkdown>
                  </div>
                )}
              </Card>
            </Col>
          </Row>
        </Content>
      </Layout>
    </ConfigProvider>
  );
}
