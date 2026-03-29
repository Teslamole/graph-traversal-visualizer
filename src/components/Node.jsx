import "./node.css";

function Node({ id, x, y, onClick, isSelected, isPivot, isVisited }) {
  const clickNode = (e) => {
    e.stopPropagation();
    onClick();
  };

  let nodeClass = "point";
  if (isSelected) nodeClass += " selected";
  if (isPivot) nodeClass += " pivot";
  else if (isVisited) nodeClass += " visited";

  return (
    <div
      className={nodeClass}
      style={{ left: x, top: y, position: "absolute" }}
      onClick={clickNode}
    >
      {id}
    </div>
  );
}
export default Node;
