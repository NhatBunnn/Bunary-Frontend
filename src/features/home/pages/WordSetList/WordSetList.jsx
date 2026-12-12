import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import TitleSection from "@/components/TitleSection";
import styles from "./WordSetList.module.css";
import { bindClass } from "@/utils/classnames";
import { useWordSetList } from "@/features/wordsets/hooks";
import FilterBar from "./FilterBar/FilterBar";
import { WordSet } from "@/features/wordsets/components";
import Tabs from "../components/Tabs/Tabs";
import { getPaginationPages } from "@/utils/pagination";

const c = bindClass(styles);

function WordSetList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { wordSetList, pagination, fetchWordSets } = useWordSetList();

  useEffect(() => {
    fetchWordSets(searchParams);
  }, [searchParams]);

  const updateSearchParams = (updates) => {
    setSearchParams((prev) => {
      const params = Object.fromEntries(prev);

      Object.entries(updates).forEach(([key, value]) => {
        if (value === "" || value == null) {
          delete params[key];
        } else {
          params[key] = value;
        }
      });

      return params;
    });
  };

  const currentPage = (pagination?.currentPage ?? 0) + 1;
  const totalPages = pagination?.totalPages ?? 1;

  return (
    <div className={c("wordSetList")}>
      <Tabs />
      <TitleSection title="Bộ từ vựng phổ biến" />

      <FilterBar
        className={c("filterBar")}
        queryParams={Object.fromEntries(searchParams)}
        updateSearchParams={updateSearchParams}
      />

      <div className={c("grid")}>
        {wordSetList.map((d, i) => (
          <div className={c("gridItem")} key={d.id || i}>
            <WordSet wordSet={d} index={i} size="large" author={d.author} />
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className={c("paginationWrap")}>
          <ul className="pagination mb-0">
            <li className={`page-item ${currentPage <= 1 ? "disabled" : ""}`}>
              <button
                className="page-link"
                onClick={() => updateSearchParams({ page: 1 })}
                disabled={currentPage <= 1}
              >
                Trang đầu
              </button>
            </li>

            {getPaginationPages(currentPage, totalPages).map((page, i) => (
              <li
                className={`page-item ${page === currentPage ? "active" : ""}`}
                key={i}
              >
                {page === "..." ? (
                  <span className="page-link">...</span>
                ) : (
                  <button
                    className="page-link"
                    onClick={() => updateSearchParams({ page })}
                  >
                    {page}
                  </button>
                )}
              </li>
            ))}

            <li className={`page-item ${currentPage >= totalPages ? "disabled" : ""}`}>
              <button
                className="page-link"
                onClick={() => updateSearchParams({ page: totalPages })}
                disabled={currentPage >= totalPages}
              >
                Cuối
              </button>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}

export default WordSetList;
