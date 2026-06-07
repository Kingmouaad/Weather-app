import { Form, useNavigate, useSearchParams } from "react-router";
import { useEffect, useState, type FormEvent } from "react";
import styled from "styled-components";

export const Input = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const currentCity = searchParams.get("city") ?? "";
  const [value, setValue] = useState(currentCity);

  useEffect(() => {
    setValue(currentCity);
  }, [currentCity]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = value.trim();

    if (!trimmed || trimmed === currentCity) {
      setValue(currentCity);
      return;
    }

    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=1`
      );
      const geoData = await geoRes.json();
      if (!geoData.results?.length) {
        window.alert(`City "${trimmed}" does not exist. Please try a different name!`);
        return;
      }
      navigate(`/?city=${encodeURIComponent(trimmed)}`);
    } catch (err) {
      window.alert("Failed to search for city. Please try again later.");
    }
  };

  return (
    <StyledWrapper>
      <div className="group">
        <svg viewBox="0 0 24 24" aria-hidden="true" className="search-icon">
          <g>
            <path d="M21.53 20.47l-3.66-3.66C19.195 15.24 20 13.214 20 11c0-4.97-4.03-9-9-9s-9 4.03-9 9 4.03 9 9 9c2.215 0 4.24-.804 5.808-2.13l3.66 3.66c.147.146.34.22.53.22s.385-.073.53-.22c.295-.293.295-.767.002-1.06zM3.5 11c0-4.135 3.365-7.5 7.5-7.5s7.5 3.365 7.5 7.5-3.365 7.5-7.5 7.5-7.5-3.365-7.5-7.5z" />
          </g>
        </svg>
        <Form onSubmit={handleSubmit}>
          <input
            id="query"
            className="input"
            type="search"
            placeholder="Search..."
            name="city"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        </Form>
      </div>
    </StyledWrapper>
  );
};

const StyledWrapper = styled.div`
  .group {
    display: flex;
    line-height: 28px;
    align-items: center;
    position: relative;
    max-width: 400px;
    width: 100%;
  }

  .input {
    font-family: "Montserrat", sans-serif;
    width: 100%;
    height: 50px;
    padding-left: 2.5rem;
    padding-right: 1rem;
    box-shadow:
      0 0 0 1.5px #2b2c37,
      0 0 25px -17px #000;
    border: 0;
    border-radius: 12px;
    background-color: #16171d;
    outline: none;
    color: #ffffff;
    transition: all 0.25s cubic-bezier(0.19, 1, 0.22, 1);
    cursor: text;
    z-index: 0;
    font-size: 16px;
  }

  .input::placeholder {
    color: #888888;
  }

  .input:hover {
    box-shadow:
      0 0 0 2.5px #2f303d,
      0px 0px 25px -15px #000;
  }

  .input:active {
    transform: scale(0.95);
  }

  .input:focus {
    box-shadow: 0 0 0 2.5px #2f303d;
  }

  .search-icon {
    position: absolute;
    left: 1rem;
    fill: #bdbecb;
    width: 1rem;
    height: 1rem;
    pointer-events: none;
    z-index: 1;
  }
`;

export default Input;
