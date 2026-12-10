/** Màn chờ tải: khung xương theo dáng màn thật (tiêu đề lớn + một nhóm dòng), không dùng lại thẻ của văn phòng. */
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Đang tải" className="pt-20">
      <div className="hf-skel hf-sk-title" />
      <div className="hf-group">
        {[0, 1, 2, 3].map((i) => <div key={i} className="hf-skel hf-sk-row" />)}
      </div>
    </div>
  );
}
