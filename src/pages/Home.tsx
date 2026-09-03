import { useEffect, useState } from "react";
import axios from "axios";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import SearchBar from "../components/SearchBar";
import ProductCard from "../components/ProductCard";
import Filters from "../components/Filters";
import ProductModal from "../components/ProductModal";
import { type Product } from "../types/Product";
import groceryStatic from "../assets/grocery-static.png";
import groceryGif from "../assets/grocery.gif";
import ProductComparison from "../components/ProductComparison";
import PhoneComparison from "../components/PhoneComparison";
import { searchService } from "../services/searchService";
import { useAuth } from "../context/AuthContext";

type UnknownRecord = Record<string, unknown>;

type RecommendationItem = UnknownRecord;

interface ProductDetailResponse {
  masterProduct?: UnknownRecord;
  offers?: UnknownRecord[];
  recommendations?: UnknownRecord;
  reviewSummary?: UnknownRecord;
  priceHistory?: Record<string, UnknownRecord[]>;
  similarProducts?: RecommendationItem[];
  personalizedRecommendations?: RecommendationItem[];
  regionalTrends?: RecommendationItem[];
  alsoBought?: RecommendationItem[];
}

const fallbackProducts: Product[] = [
    {
      id: "tm-1",
      name: "Haier 1.5 Ton Inverter AC",
      image: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAkGBxISDxURERASEBUXFhcWEhYWExUVFRcQFxUXFhgVGBYYHSggGRolGxUVIjEhJykrLi4uFyIzODM4NygtLisBCgoKDg0OGhAQGy8mICUrLSstLy8rLS0rLS8rLzItLS0tMC0rLSsuListKy0yLS83LS8tLS0tLS0tNS0tLS0tL//AABEIAOEA4QMBIgACEQEDEQH/xAAcAAEAAQUBAQAAAAAAAAAAAAAABQEDBAYHAgj/xABHEAACAQMCAwQFBwgJAwUAAAABAgMAERIEIQUTMRQiQVEGMmGBkRUjUlNxkqEHM0KTlMHS0xYXVFVigqPR4UOx8CRyorLC/8QAGgEBAAMBAQEAAAAAAAAAAAAAAAECAwQFBv/EADERAAICAQIDBgUDBQEAAAAAAAABAhEDEiEEMaETFEFR4fAFQlJxkWGBsTJiwdHxFf/aAAwDAQACEQMRAD8A7jSlKAUpSgFKUoBSlKAUpSgFKUoBSlKAUpSgFKUoBSlKAUpSgFKi/SHjSaSHmOC7E4xRr6zyHoo/ef8AgVzDiPG31Xzmq1DrEwAWOMMsQLAmwwbKRlCkHIbM4/RtffFglk38DnzcTHG68ffM7AJVvbIX8ri9e6+d9ZpoGjskckbDljIx3DYhg77G65ZKcbH1Ou+2w8K9JZ9LaTTTtPBizNBMXfHloHdBJieUwXpviS1rG1dE+BaWz/KoyxcbGb/07Oz0qO4BxmLWaddRC11bqDsyuOqMPAj/AJGxBqRrhaadM7E01aFKUqCRSlKAUpSgFKUoBSlKAUpSgFKUoBSlKAUpSgFKUoBSlKAVCelXpANFErYcxnbFFviNhckmxsB+/wB9TdaN+VNDyoGt3Q7AnwBK7X+Brbh4RnljGXI5uMySx4JThzSNR4tx6TVT82aMYhcY1Wxw7ysSMupONidtj7LHAZHduYyklsiNiQEBJIU+IG5J8TcncmrXMXzFT2i43GsUaGMPjFOhaxyvLzMQpDWx74vcX62r6Ds1iV41Z8n2089rLKvG65kKqEgkAkAXYgE2FwLnyFyB76xNXp77hA97ZoWKiRQbgEjcEHcEb+HQ2rbjxrTeMRkGRIUwxIFjMsLiK6nvALG4ueuXkTWDxji0LRsFUISY8n5ax5IufUZNY5MnQ74i9SskpbOJEYRxPVCe/l5/oRPovx/W6GWV0hilSUgvFkI1zHRkx2U22Oxvtffeuu+iHpCuv0onEZiYM0ciE3xlXqA1hcbg3sOtcZPEIh/1U9veFdI/JACdBI9iFk1Mrxki2Sd1ch7Lqw91cXxHDjUNaW9nufC+Kz5ZOORbJeRvNKUrxT2hSlKAUpSgFKUoBSlKAUpVCbC9AYuv4nBAAZ54oAehkkVAT7MiL1g/0r4f/eGk/aIv4q4pw3WDXa59Rq2DXVpMWLWtcYxLjvZQ1wP8JJ8av6/hmndUeNxH83IWGDgmQGIRZLviC06i6i23TqR6K4KKaUm7+xxd6k03Fbfc7J/Svh/94aT9oi/ip/Svh/8AeGk/aIv4q4zD6LBio7SnelkiXuqDaNA7MVZwbi9iLWB6kVcm9EMGVX1UaljN1CCyQJI7OQ8g2+btf1Bf1ul57nh+voR3jN9HU7F/Svh/94aT9oi/ip/Svh/94aT9oi/ir52msGIByAJAO24BtfYkfAmvOVbf+ZH6jHv8/p6n0X/Szh/94aT9oi/irL0HGNNOSINTBORuRHKjkDzIUm1fNOVe9PqWjdZI2KOpujDYq3mKh/DFW0iV8Qd7xPqGlYHAdcZ9JBOwCmWKOQgdAXQMQPeaz68lqnR6a3FeJYlZSrKGB6ggEEe0GvdKgHOPT70VjRl1UUYWIbahEFgo8JLKNl8GIGw3t1rUg7RNZFWWPHLA3xBdWCsqubszKpcLuw28QbdzIvsd607jHoDG9zpZTpSeq4LJGD3t0B3jPebdSLX2Fehw/F6VUmeZxPAKTbiufvY51PxCNYhGYHWRWLMxVwxTEsFKkbCwY38h7KtaktMhnlxhhBzRFkwQM7Bc7oG5dhGwAI9ZADfYHd5/QrXOxDTaPEsSe5Kb3sDsTfdcx63SV/PaR4B+TrTQOskzHVOpLIGXGGNib3SK536dSegPXeumfGw089/0v2jDB8O0SuvzX+CM/J/6IB1Or10ZnZgF066gB2WAEnmMGHruSSL3KrYXroqIAAFAAAsABYADwAr1SvKy5XklbPYhBRVIUpSsywpSlAKUpQClKUApSlAKo4uCPZVaUB83+jsccLLLqARg0iupJAXliNWDqAS4Z50QrsLZXuDU5LqIZQs8DpmFPNJkYheRjJfHloPzrxSMQEDYtZSzMF6Rx70Ei1EjSxajU6NnOUggkKo7m13ZOmWw3Fr233qHm/JaHUo/E9a6nqrPkpsQRdSbHcA+6vV73jlvJtM5FhcdkjQPRx9FyI+0SsjhpAMZZVMeTwKrYqbBSplytuVB8Qtsybi8MYjKTlgI9ScO1624mSFzA+cc6hcjjHgADYsLm4YbV/U5B/a5vup/tT+pyD+1zfdT/arPicDduTKxx5IrZI0vi2l0LRyGHUI0wiAyeSQZ6tJFMsoLk5cxWa3hdTbeqTaTQI+qPNicEk6FVklZQqiVwshBB72MUe5v3zuDYjdf6nIP7XN91P8Aan9TkH9rm+6n+1SuKxVWtkdjLnpRpsy8PLSctdOrBpBAHm1IiYBdMVMjZlgO9qrEEXKgfbY4qvDezyHTseapPLyZ++jauQIcSdmWBFuCBtIpte9bz/U5B/a5vup/tWfwX8lWjglEsjy6nE3VHxEdx0LKBdvsJt5g1He8SW0m6J7CT+VGz+iETJw7SIwKsunhDA9QwjW4PtqXpSvJbt2diVIUpSoJFKUoBSlKAUpSgFKUoBSla3q/Tvh0cjRvq1DKSrAJIwDA2IuqkGx261Ki5ckQ2lzNkpWqf1j8L/ti+35ub+Cr2m9PeGyOqJq1LMQq3SRQWOwGTKAPeat2c/J/gjXHzNlpSlULCvLuACSQABck7AAdSa9VjcS0gmgkhJIEiOhI6gOpUkfGpXPch8jA0PpAsrLaDULG9+VM0do3Fi19iWQEAkF1UH3ircXpPExVuVOsLsFj1DIBCzMcV3yyCsbAMVCm433FeNEmraNdPNBEqBDHLKst8lwKgxpjcEmxs1rb9awzw7VvpU0MkcSoojSScSbNDGV3SK1w7BQLE2W5NzattML3/nw8zHVKvQk9X6QojuqwzziPaZ4kDLGbBrG7AswBBIQMResrS8VikkCRtnlEsysPVMTkhSD7qi44NXp2mWCGOdZJGljZpcMHk3ZZBiSVDXIK72NrbXrH0PCdRpHi5Ua6hV0qQsTIIjzFdmJAsdjl08KaINbfyTqle/8ABJcQ9JIIOZzCyiOSOOQ47AyKHDdfVAO58Kv6rjUMbSK7YiOJZna115bM6i1tybxnYDxHnUTNweZ5XkZVAfUaaUrlfuRxKrg7b7gj21ht6JzX1CLIvLMcC6QtclOTO86xuPFFYhQfo2HUUUMdbv3t6kOWTwXvc2Hh/F+a+DafUQEqWUyxgKyggHdWYKdx3WsfZsa8DjYM7wpBPJg6xu6qnLVmVH3JcGwV1J2rF0UWrfVrLJGYECMsidoMiO5xxKIAAALNubE36VjxcMlj100404kDyqyP2lkxTkxxG8VsWIKsd/MVGmNv7efqTqlS+5Iw+kELOsYD8wyvEY8RmrIMmZhfZMcWy6EOtuoFW9J6SxOwHLmjDczlsyALIYr5hSCd7KxsbXANYen4TqF1nbe5m7GOWPay6P8A6ZV7byAqGPgcyP0Vr1wf0bEcWUmTTATBLyu6JzGfdEJxUlSASB4mpccaRGrI2ZEXpKhgbUGDURxLFzs2VLNHYN3bOTcg3sbVdj48GyUafUcxMC0WCB8HyCuLviVujDY9RUDpOB6gcOl0nZxGz6bl5nUtIrShMBZWHcBuTtU1wThB0+onPekSQRlJHkeSUYggxFnJJQHvDfrI3sqZRxq698hFzdGTwbjA1K5pDMiEXVnCgML22sxPh42qSqN9HNG8Okiiktkq2axuL3J6++pKsZ1qdcjWN0rFKUqpYUpSgFKUoBSlKAV8+8I4fC0ms1uqBbT6Z2ugOJmneQiOK/gL2v8AaPC9fQVfO+m1LS6LXaKON2kbXc1WAGFrlcCb3v3CQADuQPEV0YJNX+xnON0bK8c80EWqTiT6bRmGaZ100DadYBC6RmBI0e8rF2YBj9AnxArVPSPSmLUQtzRqEmSOeGbl8tnic9JFH6YINyd9xc+An+FamWLQQ6ObSyPEI9VFqcWCuV1E6SRyQkg95CbYta9+h2vAemLSGXTnktBp4RFpdOrNk9lLNdzYDNrE7eAB8bnaE2nRRwTPojUy4i4rF7W3s+FXtf6o+391YVcSNy/2xvZ8Kr2xvZ8P+ax6UBkdrb2fCq9rb2VjXqtAZPa28h+NO1t5D8ax6UBk9rPkPxp2s+QrHtVKAyO2HyFV7YfIVjUoDJ7WfIVQ6w+QrGNUoDK7afIVTtp8hWNXk0Bl9uP0R8ap28/RHxrFqhoDL7efoj41cg1mTWIt76j6u6T11+2gJalKVAFKUoBSlKAVxiH8nPEtPqNQ0SaHUJJKXQyuwYLk7AYmM2JD2I36eXXs9cBli1Wt4pqYxqHQLLO0sjyMI4dPHIy5HcbBQABt7hcjbDDVe9FJyrwJxfQnigAA0nDAAABZz0GAF/mt/wA0nW/Sx2JBx9V+TfieokjEo0cKCVXYpIWKoOoUcsE7E2BNrnfzrH4dp01Czdihm1KQLlJqNTq9RFlsTZIoSALhSQCb2628dUn4ww+chlniYd4DnM1iNwVbY+4g/ab7bxwtvZ9PUzeWvA+k9f0H21hVlaprxqfO3/asS9cZuVpXm9L1IK1WvNL0B6qt683pegPV6Fq83rzKgYYsAQeoPTzoD2GB6EHx9x6GlYMXCoFYMsYBHQ3bbp5n2Cs29AVql6peqE0BU1SlUvQFapSlAKu6T11+2rVXdH+cX/zwNQCWpSlQBSlKAUpSgFcCfVBdLxxUYCZtWqY377QdskDBR1IsXvbw6132vmji3BwOI60ayLWxjtErRGKEsGV5ZGubqQQVKEWPnW2J1ZWSs3b0B9INCulOlYarTFdNMdQX5KQyzycoMUYtdpbWWMEDu32rlOruqMcXVbHHIWNrG1/C9q23TNpUhMIj15UqyknRgtZs8iG5dwfnDYnLHFbDrfX+IcHDry9LBrpJGYKoeJrMCZB05QxNuT+kR3n8gTtGaTbKuNn05qPzKf5f/rWHWZrVIgHmoX9wNRHObzHwrkNDKvS9Rq69yLiNyD0/N/venbX+rf8A0v46kElel6je2yfVv/pfx1Xtr/Vv/pfx0BI3qt6ju2P9W/8Apfx1Ttsn1Tn9V/MoCSvS9RnbpPqZPjB/Mqo10n1Mnxh/mUBJXpeozt0n1Mnxh/mVQ66T6iX4wfzKAk70qL+UJPqJfjp/5tU+UJPqJPjB/NoCUpeov5Qk+pkHvg/mVTt0n1Unxh/mUBKXpeort8n1Unxh/mU+UJPqZPjD/MoCVvV/QH5we/8A7VDRaxmHQrvbfD/8salOCEs5J8B7Op+z30BN0pSqgUpSgFKUoBXJJvyicRl1r6bSaeByJHSNCjs2KMVyZuYoHS5OwF663XDNPrTpeHcS1cRxnk176RXHrJFfmNif0SQzbjxxPgK3w1vaszne1G0630t1sF0n1/B45Rs0YTUPgx6K7IxwP2ioTUflQ18Lgypo5Y+t4gxV0B72EgkIv9ouD1HhV/8AJJrpmi7M/PKYTdnibTDsciMcizz8ssTzDItr2sLddq5LqZCqOhO6hgbG4yAIv7ftrohGDbTRnLVSpn1nqIs0K+YI/wCa1c8L1f0E++K2wVzP8sS6hhEFDmDfMLe2e1iwHXxtfp765cOPtJqN0aZsnZwcqsmYeE6oXFo7XJHzg6MS1vcSR7hVz5L1XlH98VxHszfQb7p/2rZtIEEzOI4GzghUBuXGFlWPTmUgNGyqbmTwF7Pa5Fj3T4DT83T1OKHHuXy+/wAHSPkvVeUf3xVfkvU+Uf365NAETtShFdcTyWfTxlyefELrkl1YxFzYWtv5VLKsCvIzxaaRAZG0irGoJjEM2Ky4gNueUO+c8rEeJqr4Kvm6epePGX4dTonyXqfKP79PkzU+Uf365esUCavSctUeK0fO5kSt3WncsJQy2zEZUE+zba1XOFxQnlSypDbl4SqY0U886otflgDblMO8BYBSL7WqHwVK9XT1C4y3VdTpnyZqfKP79V+TNT5R/frQ4BpS4PKgK3hyLR6eM8vPUc28ZS23zYslnZQhB3sIieGPkt3YTHyYxEBGnaO1WTPI48y2QlJLHEg7fogQuDt1q6epaXF0uXU6l8maryj+/T5M1XlH+srl8cMeMd00/Z8YeaOWO053TnWIHMyvzCCThiQOthV+OJLNzV0hmu3ZjHFHyQMT+dCrjYm2AkFwb5WFS+C/u6ev5I75+nv3yOjnheq8o/1gqnyXqvKP9Z/xXMeJaRG0/dWDnKYzNgI0BNpr8sCwbumG4TYsCfbVzSwpeHu6Xk20+YeNedzMo+dc48z1uYdzhgbdbCnclX9XT1I747rSdJPCdV5RfrP+KoeE6vyi/WVzePF7mKPTI3NOfPhhA7OFXHECMC2XNvgMyCnW217s+kwD4JmNK0WAU2OoOnZlmNxuwbJPMNyz1p3Ovm6epPe/JdToB4Tq/KL9ZVDwnWfRi/WCubcN0mm7KFmAzZua1kbMIjqvKD2sCYxOcfEtH5VjcagYj1dKRm2HIjCty/C+CgY9LB+/1v43lcCm61dPUq+NajenqdRj4PrALBEPn84Nydyfjetm4FoWii+csXY3a3QeS38bfvNcG9GdLqe1xdmSQSB1sVBAC3Fyx+hbrfa1fRVc/E4OxaV2bcNneZN1QpSlcx0ilKUApSlAK+e+BkTtxHSSEmI6wyMuSIuRlkUNckNleNehGwN6+hK1XVfk84dJNJNyZEeRspOXqNREGc9WKxuBfc+HifOrxlVkUaPobpphplk1McRUDAaoZIpCM6/ne4N5BYE2Pn0rRPSrh2jh0r8pWWW6qBzS6gFplse8QTaB9xcC3Xdb9v8A6uOH/Q1P7bq/5teo/wAnXDgysYZZMWDBZNVqZELKbi6PIVbcDYgipWRpijaxQiq0rMkpiPIUxHkKrSgKYjyFMR5Cq0oCmI8hTEeQqtKApiPIUxHkKrSgKYjyFMR5Cq0oCmI8hTEeQqtKApiPIUxHkKrSgKYjyFMR5Cq0oCgFVpSgFKUoBSlKAUpSgFKUoBWPJrVDYi7sOoVSxB9pGy+8ivOpYswjUkbXdh1CdAAfAsQd/IHxtSaaKCO7FY0UE/AFjYDcmwJ23O9SkVbKHW23aKVR54h/wjLH8KvwTK65IwYeYN9x1H21EcK9JoJnaO/LYMcA1xml1UMCQACS4GPWpM6UczmC6t0e3RxawDDxttY9Ra17EgzKNbNCMk90zIpSlVLCrc86oLswHgPMnyA6k+wU1EwRSxubeA6k9AB7SbD31hSypAvOnYZna/W198E8lABJO2yljsDaUirZf7YTuIZWHnZV/B2DfhXqHWozY3Kt9FlKMQOpAYd4e0XFYWq1sxzOnRJMLCzGxkYqr2BJAQWde8b+O229nhPFI9bHi0ZRsVfEk7XAIZXsCCMl3sDuCNiCbadrIUt6JuleIlIUAsWIABY2uT5mwAv9gr3VC4pSsTUMWblKSu15GGxCm4Cg+BNjv4AHxINCG6PcutRTjcsw6hVZyPtCg299eG4gg9YSKPMxviPaWtYD7a9PJHBHclY0H/nvNYfBuPw6m4RgGFjiSL4sAytsbbqQffVtO10V1b03uScbhgGUhgdwQbgjzBr1WMmkCuXQ4g3zUeqzfSt4N7R1vvewtk1UuKUrzLIFUsTYAEk+wbmgKTTKgyZgo8ybb+A+2rHbL+rFKw88Qn4SFT+FU00BJ5kg756DwjU/oj2+Z8T7LAedbrCh7q5BRnL/AIY+lwPE7E28kPiRVqK34lyPXIWCm6MeiupUk9bKTs3uJrJq3NErriwDKfA7jzB/femnjxULkWt4tubX2ufGw2v123qCS5SlKgkUpSgFKUoDG0v5yU+OYH+URobfFm+Nal6TRjtjMLXWNZRdsTmtwH32xFhuQVBvfe5ra3OEtz6r2F/ASjYX/wDcLD7VA8RWFxXgEczcwFo5bhla5ZeYqlVLIdiBtsLXta9ib645KMrZz5YOUaXmaJrApVgWWyjmXwePlvHayWF2xQM3+Fcze+QrfvRWMLoYAPGNWNgwF27xsG3AuTYbAeAtaoHQeicjsRqZGCLICqrYM7oQVmzDEgMCwIPfOxJuotteg0aQxiKMFVW9gWLHckndiSdyavmnFqkycMWt2jIpSlc5uY2s6xjwMm/+VGcf/JRUXxjSiXUxLJIY0VSwF8eYb3Iv1BUrEdvBiOl6ltZGWTu+sCGX2spva/hfp76saxTNAeUVuemQB3B3BBBxYG43BsRuD0q8XRlON2v3NM4zxqWGWVNPqBJG6plKY8ysrMY2tJHZAyoF3bpiL9DeflmXT8jDU58xo440tFg8WaoQpRQRgrlhv4G/nVqDUS8ueGbSyZPkBipxkyQIBcXSMWAXd/Cs3TcCA1I1D4Fgo3VQCZMSCxNt+rH2kj6IrWUo1T/6Ugnz9omqUpXOdArG0Y3kPm5/BVUf9vxrJrEQ4TEHpJ3lP+MKAy/dUEf5vKpRV80ad6RD/wBZK1w+ADBCZDa6rlcEYYMO6blRuRmNwILX2Cn52MctYpBL86FV+WgUsYwW2sbZGMfONu12A33ivo8JHM0bskt8hc3TMABSVN91Kgg+B9m1QvC/RWSS3aWKKhXFUOLEqiJJdgScHMa+NyAPNi3ZDLFJNvkcnZSU3tzZtPBFtpYRcn5pNyWJ9UeLAH4gfYOlZtWdHplijWNb4ooVbm5sBYb1erjfM7EKxuIeoPa8YP2GRQRWTVnVxZoVBseqnyYG6n3EA0XMS5MuswAuTYDck+VQ764xzOQFlRwJAVkjBUBQtyGYXUlRuPOsyXUloSVjDncPGWsR4MvQ3/eOnUVBOsuWS6Z1tbljIHHe9heI92/RTsL7eFrxRnOXKjYOHKFjWLJS0aqrAHocR/5v4VlVC8O1UqlYzpSi37z5sxuf0jdBkSepvU1VJKmaRdoUpSoJFKUoBSlKA8yRhgVYAg7EHoRVlY2RSFPMP6IdrbeRcAk/aQT51dlkVRdmCjpckDc9OvjWv83Up/1S4DSLIWaAcsc5OUzWtYcoP5m7dPIRRsS9N6rWrQvrwUya4DjmbwWxPINmOx6GboL9OuxqQ4LNML9oa1wgGbRbzkMXCYfoWwxB73WhJM0pSgFWOzWfNSVv64Hqtta5HgfaPIXvYVfrE4qJTCRCbPdbHu7LmuR7wI9XLwoRRfjLXOQUC/dsxJI9osLfjVytal1uoVgA+aqQb56f5xOZD6tyNwi6gG4Xrt4Wl+FzyNmJEZSHbEkxkYFiVXuMdwtr3/GhJnUpSgFW54VdcWFx8DcbggjcEHxFXKUBjgOqWuJTfa/cOPtIBBPuFZFRfFp5lYcoCxU4Xws036KOWYED7N+v2HCOr1fgLi4wLCMFlJAYyAN3bb449dr+RA2GlWNFKWjVmUqbd4G3rDY9CR1q/QClK8SSKtsmC3NhcgXJ6Ae2gLcmm7+akq22VujKPBh4/b1H4V7UtkbqoX9EhiSfO4tt8TVrVasKjlCrstwFyUXktshJNgSagVm1oChpEsrJHK2UW/z/AHnBts3LsCpA6mwuBcRRs9KiOFNMr4yyl9nvkYrhs+4LIB1jF/eak1nQi4dSD0IItYGx/GhJcpSlAKUpQCqXqtLUBH8T0QlKEOqlcvWQSKQwse6T1t0P2+BNR/yGobISrdSTHeMEbszHmC/zhuxsdrdetyZ/EeVUwHkKA19eDKsbRCcYHA+p3gyIiA3BtaydLbXq0OCRKe5qMdza6hsUKwjFd9iOStjvsbEGtk5S+Q+FOUv0R8KA8DVIf0h8auBx5igQeQ+FVtQAsKtyMCCL9QRVy1UwHlQGvabgESx4NJl3ZFJx3tIiJsSSdsL7k7k9BYCT4eFiVspQ7MxZjjiL2C7Lc22UeNZvLHkKcpfoj4UBb7Wn0xVxZVPQg0EY8h8K9AeygF6pmPOvVqpiKAjuKaGOa2TlbKym1t0fHLqNj3RZhuN6wV4JCpNpmAKFGBsRi27W22JO/wBpNT2A8hVOUvkPhQFiCaJEVAwAUAD7ALVcXUoejD4175S/RHwqoQeQ+FAVDDzrB4joeY6OGUFQy2ZA6lXxvsTs3cFj7TtvWfaqWoDXJfRlGXEzbAYrZADgFlUZkHvt86bna9um5NVPAUBZhKLszN3o817xluMSelpTbyN+oJFbDiPKqcseQoDXX4HEQymchCALAb7RPHkSSQWIbqAAbbg9ao/BYmOTTgOSTdFCLvygQFubArCARvuxPUC2x8pfoj4U5a/RHwoAsynowNe6oFHlVaAUpSgFKUoBSlKAUpSgFKUoBSlKAUpSgFKUoBSlKAUpSgFKUoBSlKAUpSgFKUoBSlKAUpSgP//Z", 
      description: "High efficiency cooling with energy saving technology.",
      summary: "Best seller in Cooling & Heating category.",
      platformPrices: [
        {
          platform: "Telemart",
          price: "Rs. 165,000",
          link: "https://telemart.pk/home-and-kitchen-appliances/cooling-heating.html",
          rating: 4.8,
          deliveryTime: "3-5 days",
          stockAvailable: true,
        }
      ],
    },
    {
      id: "dz-1",
      name: "M10 Wireless Earbuds",
      image: "https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&q=80&w=600",
      description: "Bluetooth 5.1 TWS Earbuds with Power Bank Case.",
      summary: "Top flash sale item on Daraz.",
      platformPrices: [
        {
          platform: "Daraz",
          price: "Rs. 850",
          link: "https://pages.daraz.pk/wow/gcp/route/daraz/pk/upr/router?hybrid=1&data_prefetch=true&prefetch_replace=1&at_iframe=1&wh_pid=/lazada/channel/pk/flashsale/7cdarZ6wBa&hide_h5_title=true&lzd_navbar_hidden=true",
          rating: 4.5,
          deliveryTime: "2-3 days",
          stockAvailable: true,
        }
      ],
    },
    {
      id: "tm-2",
      name: "Super Asia Air Cooler",
      image: "data:image/jpeg;base64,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",
      description: "Powerful air throw with energy efficient motor.",
      summary: "Perfect for summer heat.",
      platformPrices: [
        {
          platform: "Telemart",
          price: "Rs. 28,500",
          link: "https://telemart.pk/home-and-kitchen-appliances/cooling-heating.html",
          rating: 4.6,
          deliveryTime: "4-5 days",
          stockAvailable: true,
        }
      ],
    },
    {
      id: "dz-2",
      name: "T500 Smart Watch",
      image: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&q=80&w=600",
      description: "Fitness tracker with heart rate monitor.",
      summary: "Trending tech gadget.",
      platformPrices: [
        {
          platform: "Daraz",
          price: "Rs. 1,450",
          link: "https://pages.daraz.pk/wow/gcp/route/daraz/pk/upr/router?hybrid=1&data_prefetch=true&prefetch_replace=1&at_iframe=1&wh_pid=%2Flazada%2Fchannel%2Fpk%2Fbau-weekly-campaigns%2FGeQd8sT845&spm=a2a0e.tm80335142.bannerSliderDesktop.d_4",
          rating: 4.2,
          deliveryTime: "2-3 days",
          stockAvailable: true,
        }
      ],
    },
    {
      id: "tm-3",
      name: "Dawlance Refrigerator 9188",
      image: "https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?auto=format&fit=crop&q=80&w=600",
      description: "Hybrid cooling technology with long retention.",
      summary: "Reliable home appliance.",
      platformPrices: [
        {
          platform: "Telemart",
          price: "Rs. 89,000",
          link: "https://telemart.pk/home-and-kitchen-appliances/cooling-heating.html",
          rating: 4.7,
          deliveryTime: "5-7 days",
          stockAvailable: true,
        }
      ],
    },
    {
        id: "dz-3",
        name: "Fast Charging Power Bank 20000mAh",
        image: "data:image/jpeg;base64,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",
        description: "High capacity power bank for all devices.",
        summary: "Essential travel accessory.",
        platformPrices: [
          {
            platform: "Daraz",
            price: "Rs. 2,200",
            link: "https://www.daraz.pk/flash-sale/",
            rating: 4.4,
            deliveryTime: "2-4 days",
            stockAvailable: true,
          }
        ],
      }
  ];

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [query, setQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [filtersVisible, setFiltersVisible] = useState(false);
  const [allProducts, setAllProducts] = useState<Product[]>(fallbackProducts);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>(fallbackProducts);
  const [productDetail, setProductDetail] = useState<ProductDetailResponse | null>(null);
  const [productDetailLoading, setProductDetailLoading] = useState(false);
  const [productDetailError, setProductDetailError] = useState<string>("");
  const isSearching = query.trim().length > 0;
  const [historyRange, setHistoryRange] = useState<30 | 60 | 90>(30);

  const asRecord = (v: unknown): UnknownRecord => (v && typeof v === "object" ? (v as UnknownRecord) : {});
  const getString = (o: UnknownRecord, key: string) => (typeof o[key] === "string" ? (o[key] as string) : "");
  const getNumber = (o: UnknownRecord, key: string) => (typeof o[key] === "number" ? (o[key] as number) : null);

  const normalizeRecItem = (p: unknown) => {
    const o = asRecord(p);
    const bestOffer = asRecord(o.bestOffer);

    const id = String(getString(o, "_id") || getString(o, "id") || getString(o, "masterProductId") || getString(o, "productId"));
    const title = String(getString(o, "title") || getString(o, "name") || getString(o, "productName")).trim();
    const image = String(getString(o, "image") || getString(o, "productImage")).trim();
    const platform = String(getString(o, "platform") || getString(o, "sourcePlatform") || getString(bestOffer, "platform")).trim();
    const rating = getNumber(o, "rating") ?? getNumber(o, "avgRating");
    const priceText =
      String(getString(o, "priceText")).trim() ||
      (typeof o.price === "number"
        ? `Rs. ${(o.price as number).toLocaleString("en-PK")}`
        : typeof o.price === "string"
          ? (o.price as string)
          : "") ||
      (typeof o.priceMin === "number" ? `${typeof o.currency === "string" ? o.currency : ""} ${o.priceMin}`.trim() : "");
    return { id, title, image, platform, rating, priceText, raw: o };
  };

  const renderRecSection = (opts: {
    title: string;
    subtitle: string;
    items: unknown[];
  }) => {
    const items = Array.isArray(opts.items) ? opts.items.map(normalizeRecItem).filter((x) => x.title) : [];
    return (
      <div className="mt-8">
        <h3 className="text-lg font-extrabold text-gray-900">{opts.title}</h3>
        <p className="text-sm text-gray-600 mt-1">{opts.subtitle}</p>
        {items.length ? (
          <div className="mt-4 flex gap-4 overflow-x-auto pb-2">
            {items.slice(0, 20).map((x) => (
              <button
                key={x.id || x.title}
                onClick={() => handleSearch(x.title)}
                className="min-w-[220px] max-w-[220px] bg-white border border-gray-100 rounded-2xl shadow-sm hover:shadow-md transition-shadow text-left overflow-hidden"
              >
                <div className="h-32 bg-gray-50 border-b border-gray-100 flex items-center justify-center">
                  {x.image ? (
                    <img src={x.image} alt={x.title} className="h-32 w-full object-contain" />
                  ) : (
                    <div className="text-gray-400 font-semibold">No image</div>
                  )}
                </div>
                <div className="p-4">
                  <p className="text-sm font-extrabold text-gray-900 line-clamp-2 min-h-[2.5rem]">{x.title}</p>
                  <p className="text-sm font-bold text-gray-900 mt-2">{x.priceText || "N/A"}</p>
                  <p className="text-xs text-gray-600 mt-1">
                    {x.platform ? x.platform : "Multiple platforms"}
                    {typeof x.rating === "number" ? ` • Rating ${x.rating}` : ""}
                  </p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="mt-4 bg-gray-50 border border-gray-100 rounded-2xl p-6 text-sm text-gray-600">
            No recommendations available yet for this section.
          </div>
        )}
      </div>
    );
  };

  useEffect(() => {
    let isMounted = true;

    const loadDeals = async () => {
      try {
        const userId = isAuthenticated && user && user._id ? user._id : undefined;
        const data = await searchService.getFlashDeals(userId);

        const buckets = [
          { list: data.flashDeals || [], badge: "FLASH_DEAL" as const },
          { list: data.bestValueDeals || [], badge: "BEST_VALUE" as const },
          { list: data.limitedTimeDeals || [], badge: "LIMITED_TIME" as const },
          { list: data.personalizedDeals || [], badge: "PERSONALIZED" as const },
        ];

        const byId = new Map<string, Product>();

        for (const bucket of buckets) {
          for (const deal of bucket.list) {
            const id = String(deal._id || deal.id || "");
            if (!id) {
              continue;
            }

            const existing = byId.get(id);
            const baseProduct: Product =
              existing ||
              {
                id,
                name: deal.productName || deal.name || "Deal",
                image: deal.productImage || deal.image || "",
                description:
                  deal.brand && deal.platform
                    ? `${deal.brand} on ${deal.platform}`
                    : "Flash deal from partner platforms",
                summary:
                  bucket.badge === "BEST_VALUE"
                    ? "Best value for money based on rating and price."
                    : bucket.badge === "PERSONALIZED"
                    ? "Recommended for you based on your activity."
                    : "Limited time offer from Daraz, Telemart and more.",
                platformPrices: [],
              };

            const priceEntry = {
              platform: deal.platform || "Platform",
              price:
                typeof deal.price === "number"
                  ? `Rs. ${deal.price.toLocaleString("en-PK")}`
                  : String(deal.price || ""),
              link: deal.productUrl || "#",
              rating: typeof deal.rating === "number" ? deal.rating : 0,
              deliveryTime: deal.availability || "N/A",
              stockAvailable: deal.availability !== "Out of Stock",
            };

            // Fallback to search if link is missing or invalid
            if (!priceEntry.link || priceEntry.link === "#") {
               const productName = deal.productName || deal.name || "";
               if (priceEntry.platform === "Daraz" && productName) {
                   priceEntry.link = `https://www.daraz.pk/catalog/?q=${encodeURIComponent(productName)}`;
               } else if (priceEntry.platform === "Telemart" && productName) {
                   priceEntry.link = `https://www.telemart.pk/search?q=${encodeURIComponent(productName)}`;
               }
            }

            const nextPrices = [...baseProduct.platformPrices];
            const hasSamePlatform = nextPrices.some(
              (p) => p.platform === priceEntry.platform && p.link === priceEntry.link
            );
            if (!hasSamePlatform) {
              nextPrices.push(priceEntry);
            }

            const merged: Product = {
              ...baseProduct,
              platformPrices: nextPrices,
              badge: baseProduct.badge || bucket.badge,
              dealType: deal.dealType,
              discountPercentage: deal.discountPercentage,
              remainingTime: deal.remainingTime,
              expiryTime: deal.expiryTime,
              isBestValue: baseProduct.isBestValue || bucket.badge === "BEST_VALUE" || deal.isBestValue,
            };

            byId.set(id, merged);
          }
        }

        const products = Array.from(byId.values());

        if (isMounted && products.length > 0) {
          // Filter out backend dummy data (PS5, Pixel, etc.) if they exist
          const isDummyData = products.some(p => 
            p.name.includes("PlayStation 5") || 
            p.name.includes("Google Pixel") || 
            p.name.includes("Samsung Galaxy S24") ||
            p.name.includes("MacBook Air")
          );

          if (isDummyData) {
            console.log("Detected dummy data from backend, using fallback deals instead.");
            setAllProducts(fallbackProducts);
            setFilteredProducts(fallbackProducts);
          } else {
            setAllProducts(products);
            setFilteredProducts(products);
          }
        }
      } catch (error) {
        console.error("Failed to load flash deals:", error);
        if (isMounted) {
          setAllProducts(fallbackProducts);
          setFilteredProducts(fallbackProducts);
        }
      }
    };

    loadDeals();

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, user]);

  function handleSearch(q: string) {
    const trimmed = q.trim();
    setQuery(trimmed);

    const result = allProducts.filter((p) => p.name.toLowerCase().includes(trimmed.toLowerCase()));
    setFilteredProducts(result);

    const qLower = trimmed.toLowerCase();
    const isLaptop = qLower.includes("laptop");
    const isPhone = qLower.includes("phone") || qLower.includes("mobile");
    if (!trimmed || isLaptop || isPhone) {
      setProductDetail(null);
      setProductDetailError("");
      setProductDetailLoading(false);
      return;
    }

    setProductDetailLoading(true);
    setProductDetailError("");
    setProductDetail(null);
    axios
      .get(`http://localhost:5000/api/product-detail`, {
        params: {
          q: trimmed,
          userId: isAuthenticated && user ? String(user._id || user.id || "") : "",
          region: "Rawalpindi",
          fast: true,
        },
        timeout: 20000,
      })
      .then((res) => {
        setProductDetail(res.data || null);
      })
      .catch((err) => {
        const msg =
          err?.response?.data?.message ||
          (typeof err?.message === "string" ? err.message : "") ||
          "Failed to load product detail";
        setProductDetailError(msg);
        setProductDetail(null);
      })
      .finally(() => {
        setProductDetailLoading(false);
      });
  }
  const applyFilters = (filters: {
    minPrice: number;
    maxPrice: number;
    platform: string[];
    rating: number;
    sortBy: string;
  }) => {
    const filtered = allProducts.filter((product) => {
      const priceMatch = product.platformPrices.some((p) => {
        const numeric = parseInt(p.price.replace(/[^\d]/g, ""));
        return numeric >= filters.minPrice && numeric <= filters.maxPrice;
      });

      const ratingMatch = product.platformPrices.some((p) => p.rating >= filters.rating);

      const platformMatch =
        filters.platform.length === 0 ||
        product.platformPrices.some((p) => filters.platform.includes(p.platform));

      return priceMatch && ratingMatch && platformMatch;
    });

    if (filters.sortBy === "priceLow") {
      filtered.sort((a, b) => {
        const aMin = Math.min(...a.platformPrices.map((p) => parseInt(p.price.replace(/[^\d]/g, ""))));
        const bMin = Math.min(...b.platformPrices.map((p) => parseInt(p.price.replace(/[^\d]/g, ""))));
        return aMin - bMin;
      });
    } else if (filters.sortBy === "priceHigh") {
      filtered.sort((a, b) => {
        const aMin = Math.min(...a.platformPrices.map((p) => parseInt(p.price.replace(/[^\d]/g, ""))));
        const bMin = Math.min(...b.platformPrices.map((p) => parseInt(p.price.replace(/[^\d]/g, ""))));
        return bMin - aMin;
      });
    } else if (filters.sortBy === "ratingHigh") {
      filtered.sort((a, b) => {
        const aMax = Math.max(...a.platformPrices.map((p) => p.rating));
        const bMax = Math.max(...b.platformPrices.map((p) => p.rating));
        return bMax - aMax;
      });
    }

    setFilteredProducts(filtered);
  };

  return (
    <>
      <Navbar />

      {/* Hero Section */}
      <section className="relative bg-slate-50 py-14 md:py-20 px-6 overflow-visible">
        <div className="max-w-7xl mx-auto relative z-30">
          <div className="flex flex-col md:flex-row items-center gap-12">
            <div className="flex-1 text-center md:text-left">
              <div className="inline-block mb-4">
                <span className="bg-slate-900 text-white text-sm font-semibold px-4 py-2 rounded-full shadow-sm">
                  Smart Price Comparison
                </span>
              </div>
              <h1 className="text-4xl md:text-6xl font-extrabold mb-6 leading-tight">
                <span className="text-slate-900">Find the Best Deals</span>
                <br />
                <span className="text-slate-900">in Pakistan</span>
              </h1>
              <p className="text-lg md:text-xl text-slate-600 mb-8 max-w-2xl">
                Compare prices from Daraz, Telemart & more. Save money with live price tracking and smart recommendations.
              </p>
              <div className="flex flex-row flex-nowrap gap-2 sm:gap-4 max-w-2xl relative z-20">
                <div className="flex-1 relative min-w-0">
                  <SearchBar onSearch={handleSearch} />
                </div>
                <button
                  onClick={() => setFiltersVisible(!filtersVisible)}
                  title="Filters"
                  className="shrink-0 px-3 sm:px-6 py-3 bg-white border border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 transition-colors shadow-sm flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                  </svg>
                  <span className="hidden sm:inline">Filters</span>
                </button>
              </div>
            </div>

            <div className="w-full md:w-1/2 flex justify-center items-center">
              <div className="relative w-[350px] h-[350px] group">
                <div className="absolute inset-0 bg-primary-100 rounded-3xl transform rotate-6 group-hover:rotate-12 transition-transform duration-500"></div>
                <div className="relative w-full h-full bg-white rounded-3xl shadow-lg border border-slate-200 p-8 flex items-center justify-center">
                  <img
                    src={groceryStatic}
                    alt="Grocery Static"
                    className="w-full h-full object-contain group-hover:opacity-0 transition-opacity duration-300"
                  />
                  <img
                    src={groceryGif}
                    alt="Grocery GIF"
                    className="absolute inset-8 w-[calc(100%-4rem)] h-[calc(100%-4rem)] object-contain opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {filtersVisible && (
        <section className="px-6 py-4">
          <Filters onFilter={applyFilters} />
        </section>
      )}

      {/* Flash Deals */}
      {!isSearching ? (
        <section className="px-6 py-12 bg-slate-50 relative z-10">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row items-end justify-between mb-8 gap-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-3xl md:text-4xl font-bold text-slate-900">Flash Deals</h2>
                  <span className="bg-primary-50 text-primary-700 text-sm font-semibold px-3 py-1 rounded-full border border-primary-100">
                    Live
                  </span>
                </div>
                <p className="text-slate-600">Limited-time prices from partner platforms.</p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <div key={product.id} onClick={() => setSelectedProduct(product)}>
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      {query.trim().toLowerCase().includes("laptop") ? (
        <section className="px-6 py-8 bg-white">
          <h2 className="text-2xl font-semibold mb-4 text-slate-900">Price Comparison</h2>
          <ProductComparison />
        </section>
      ) : query.trim().toLowerCase().includes("phone") || query.trim().toLowerCase().includes("mobile") ? (
        <section className="px-6 py-8 bg-white">
          <h2 className="text-2xl font-semibold mb-4 text-slate-900">Price Comparison</h2>
          <PhoneComparison />
        </section>
      ) : (
        <section className="px-6 py-10 bg-white">
          <div className="max-w-7xl mx-auto">
            {!query.trim() ? null : productDetailLoading ? (
              <div className="bg-gray-50 border border-gray-100 rounded-2xl p-10 text-center text-gray-700 font-semibold">
                Loading product details...
              </div>
            ) : productDetail ? (
              <div className="bg-white border border-gray-100 rounded-2xl shadow-lg p-6">
                <div className="flex flex-col md:flex-row gap-6">
                  <div className="w-full md:w-72 bg-gray-50 border border-gray-100 rounded-2xl p-4 flex items-center justify-center">
                    {productDetail.masterProduct?.image ? (
                      <img
                        src={productDetail.masterProduct.image}
                        alt={productDetail.masterProduct?.title || "Product"}
                        className="w-full h-56 object-contain"
                      />
                    ) : (
                      <div className="text-gray-400 font-semibold">No image</div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h2 className="text-2xl font-extrabold text-gray-900 break-words">{productDetail.masterProduct?.title || query}</h2>
                    <p className="text-sm text-gray-600 mt-1">
                      {productDetail.masterProduct?.brand ? `${productDetail.masterProduct.brand} ` : ""}
                      {productDetail.masterProduct?.model ? productDetail.masterProduct.model : ""}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-3">
                      <div className="px-4 py-2 rounded-xl bg-gray-50 border border-gray-100">
                        <p className="text-xs text-gray-500 font-semibold">Avg Rating</p>
                        <p className="text-sm font-bold text-gray-900">{productDetail.reviewSummary?.avgRating ?? "N/A"}</p>
                      </div>
                      <div className="px-4 py-2 rounded-xl bg-gray-50 border border-gray-100">
                        <p className="text-xs text-gray-500 font-semibold">Total Reviews</p>
                        <p className="text-sm font-bold text-gray-900">{productDetail.reviewSummary?.totalReviews ?? 0}</p>
                      </div>
                      <div className="px-4 py-2 rounded-xl bg-gray-50 border border-gray-100">
                        <p className="text-xs text-gray-500 font-semibold">Category</p>
                        <p className="text-sm font-bold text-gray-900">{productDetail.masterProduct?.category || "general"}</p>
                      </div>
                    </div>

                    <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4">
                        <p className="text-sm font-bold text-gray-900 mb-1">Best Value</p>
                        <p className="text-xs text-gray-600">
                          {productDetail.recommendations?.bestValue?.platform
                            ? `${productDetail.recommendations.bestValue.platform}`
                            : "N/A"}
                        </p>
                      </div>
                      <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4">
                        <p className="text-sm font-bold text-gray-900 mb-1">Best Seller</p>
                        <p className="text-xs text-gray-600">
                          {productDetail.recommendations?.bestSeller?.platform
                            ? `${productDetail.recommendations.bestSeller.platform}`
                            : "N/A"}
                        </p>
                      </div>
                      <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4">
                        <p className="text-sm font-bold text-gray-900 mb-1">Fastest Delivery</p>
                        <p className="text-xs text-gray-600">
                          {productDetail.recommendations?.fastestDelivery?.platform
                            ? `${productDetail.recommendations.fastestDelivery.platform}`
                            : "N/A"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-8">
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <h3 className="text-lg font-extrabold text-gray-900">Price History</h3>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setHistoryRange(30)}
                        className={`px-3 py-1 rounded-lg text-sm font-bold border ${
                          historyRange === 30 ? "bg-primary-600 text-white border-primary-600" : "bg-white text-gray-700 border-gray-200"
                        }`}
                      >
                        30D
                      </button>
                      <button
                        onClick={() => setHistoryRange(60)}
                        className={`px-3 py-1 rounded-lg text-sm font-bold border ${
                          historyRange === 60 ? "bg-primary-600 text-white border-primary-600" : "bg-white text-gray-700 border-gray-200"
                        }`}
                      >
                        60D
                      </button>
                      <button
                        onClick={() => setHistoryRange(90)}
                        className={`px-3 py-1 rounded-lg text-sm font-bold border ${
                          historyRange === 90 ? "bg-primary-600 text-white border-primary-600" : "bg-white text-gray-700 border-gray-200"
                        }`}
                      >
                        90D
                      </button>
                    </div>
                  </div>

                  {(() => {
                    const key = historyRange === 30 ? "days30" : historyRange === 60 ? "days60" : "days90";
                    const rows = Array.isArray(productDetail.priceHistory?.[key]) ? productDetail.priceHistory[key] : [];
                    const data = rows
                      .map((r) => {
                        const rr = asRecord(r);
                        return {
                          date: String(getString(rr, "date") || ""),
                          min: getNumber(rr, "priceMin"),
                          max: getNumber(rr, "priceMax"),
                          currency: String(getString(rr, "currency") || ""),
                        };
                      })
                      .filter((x) => x.date && (typeof x.min === "number" || typeof x.max === "number"));

                    return data.length ? (
                      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 h-72">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
                            <YAxis tick={{ fontSize: 11 }} />
                            <Tooltip />
                            <Line type="monotone" dataKey="min" stroke="#4f46e5" strokeWidth={2} dot={false} name="Min" />
                            <Line type="monotone" dataKey="max" stroke="#334155" strokeWidth={2} dot={false} name="Max" />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <div className="bg-gray-50 border border-gray-100 rounded-2xl p-10 text-center text-gray-700 font-semibold">
                        No price history yet.
                      </div>
                    );
                  })()}
                </div>

                <div className="mt-8">
                  <h3 className="text-lg font-extrabold text-gray-900 mb-3">All Listings</h3>
                  {Array.isArray(productDetail.offers) && productDetail.offers.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {productDetail.offers.slice(0, 8).map((o, idx: number) => {
                        const oo = asRecord(o);
                        const platform = getString(oo, "platform");
                        const title = getString(oo, "title");
                        const priceText = getString(oo, "priceText");
                        const rating = getNumber(oo, "rating");
                        const reviewsCount = getNumber(oo, "reviewsCount");
                        const deliveryText = getString(oo, "deliveryText");
                        const availability = getString(oo, "availability");
                        const label = getString(oo, "label");
                        const listingUrl = getString(oo, "listingUrl");

                        return (
                          <div key={idx} className="bg-gray-50 border border-gray-100 rounded-2xl p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-gray-500">{platform}</p>
                              <p className="text-sm font-bold text-gray-900 truncate">{title}</p>
                              <p className="text-sm font-extrabold text-gray-900 mt-2">{priceText || "N/A"}</p>
                              <p className="text-xs text-gray-600 mt-1">
                                {typeof rating === "number" ? `Rating ${rating}` : "Rating N/A"} •{" "}
                                {typeof reviewsCount === "number" ? `${reviewsCount} reviews` : "reviews N/A"}
                              </p>
                              {deliveryText ? <p className="text-xs text-gray-600 mt-1">Delivery: {deliveryText}</p> : null}
                              {availability ? <p className="text-xs text-gray-600 mt-1">Availability: {availability}</p> : null}
                            </div>
                            <div className="flex flex-col items-end gap-2">
                              {label ? (
                                <span className="text-xs font-bold px-2 py-1 rounded-full bg-primary-100 text-primary-700">
                                  {label}
                                </span>
                              ) : null}
                              <a
                                href={listingUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm font-bold text-primary-700 hover:underline"
                              >
                                Open
                              </a>
                            </div>
                          </div>
                        </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="bg-gray-50 border border-gray-100 rounded-2xl p-10 text-center text-gray-700 font-semibold">
                      No listings found.
                    </div>
                  )}
                </div>

                {renderRecSection({
                  title: "Similar Products",
                  subtitle: "Based on category, brand, and specifications similarity.",
                  items: productDetail.similarProducts || [],
                })}

                {renderRecSection({
                  title: "Recommended for You",
                  subtitle: "Based on your browsing history and preferences.",
                  items: productDetail.personalizedRecommendations || [],
                })}

                {renderRecSection({
                  title: "Trending in Your Area (Rawalpindi)",
                  subtitle: "Based on popular products viewed and purchased in your region.",
                  items: productDetail.regionalTrends || [],
                })}

                {renderRecSection({
                  title: "People Also Bought",
                  subtitle: "Based on products frequently bought together with this item.",
                  items: productDetail.alsoBought || [],
                })}
              </div>
            ) : (
              <div className="flex flex-col justify-center items-center">
                <p className="text-lg text-black mb-2 text-center">No product available</p>
                {productDetailError ? <p className="text-sm text-gray-600 text-center">{productDetailError}</p> : null}
              </div>
            )}
          </div>
        </section>
      )}
      <Footer />
    </>
  );
}
