import networkx as nx
import plotly.graph_objects as go
from knowledge_base import knowledge_base
from pathlib import Path


def create_knowledge_graph():
    G = nx.DiGraph()

    root = "Cybersecurity Threats"

    G.add_node(root, color="#2563eb", size=32)

    pos = {}
    threat_positions = []
    y = 0

    for threat, details in knowledge_base.items():

        G.add_node(threat, color="#ef4444", size=26)
        G.add_edge(root, threat, relation="Has threat")

        start_y = y

        for indicator in details["indicators"]:

            node = (threat, indicator)

            G.add_node(
                node,
                label=indicator,
                color="#f59e0b",
                size=18
            )

            G.add_edge(
                threat,
                node,
                relation="Has indicator"
            )

            pos[node] = (2, y)
            y -= 1

        recommendation = details["recommendation"]
        node = (threat, recommendation)

        G.add_node(
            node,
            label=recommendation,
            color="#22c55e",
            size=20
        )

        G.add_edge(
            threat,
            node,
            relation="Recommended response"
        )

        pos[node] = (2, y)

        middle_y = (start_y + y) / 2

        pos[threat] = (1, middle_y)
        threat_positions.append(middle_y)

        y -= 2

    pos[root] = (
        0,
        sum(threat_positions) / len(threat_positions)
    )

    edge_x = []
    edge_y = []

    for source, target in G.edges():

        x0, y0 = pos[source]
        x1, y1 = pos[target]

        edge_x.extend([x0, x1, None])
        edge_y.extend([y0, y1, None])

    edge_trace = go.Scatter(
        x=edge_x,
        y=edge_y,
        mode="lines",
        line=dict(width=1.5, color="#64748b"),
        hoverinfo="none"
    )

    node_trace = go.Scatter(
        x=[pos[node][0] for node in G.nodes()],
        y=[pos[node][1] for node in G.nodes()],
        text=[
            G.nodes[node].get("label", node)
            for node in G.nodes()
        ],
        mode="markers+text",
        textposition=[
            "top center" if node == root
            else "middle right" if pos[node][0] == 2
            else "top center"
            for node in G.nodes()
        ],
        textfont=dict(size=12, color="#f8fafc"),
        marker=dict(
            color=[
                G.nodes[node]["color"]
                for node in G.nodes()
            ],
            size=[
                G.nodes[node]["size"]
                for node in G.nodes()
            ],
            line=dict(width=1, color="#ffffff")
        ),
        hoverinfo="text"
    )

    fig = go.Figure(data=[edge_trace, node_trace])

    fig.update_layout(
        title="Cybersecurity Semantic Knowledge Network",
        template="plotly_dark",
        paper_bgcolor="#0f172a",
        plot_bgcolor="#0f172a",
        height=600,
        showlegend=False,
        margin=dict(l=30, r=30, t=70, b=30),
        xaxis=dict(
            visible=False,
            range=[-0.5, 3.8]
        ),
        yaxis=dict(visible=False),
        hovermode="closest"
    )

    return fig


if __name__ == "__main__":

    output = (
        Path(__file__).resolve().parent.parent
        / "data"
        / "knowledge_graph.html"
    )

    output.parent.mkdir(exist_ok=True)

    fig = create_knowledge_graph()

    fig.write_html(str(output))

    print("Improved Knowledge Graph generated successfully!")

    fig.show()