export interface Punkt{
  lat: number;
  lng: number;
  spd: number;
  ms: number;
  czy_sek: boolean;
}
export abstract class Tor {
  private nazwa_: string;
  private punkty_: Punkt[] = [];

  private best_time_: number= Number.MAX_SAFE_INTEGER;
  private best_time_date_: Date = new Date(0);

  private ilosc_sektorow_: number = 0;
  private najlepsze_czasy_w_sektorach_: number[] = [];

  constructor(name: string) {
    this.nazwa_ = name;
  }

  public getBestTime(): number {return this.best_time_;}

  public getBestTimeDate(): Date {return this.best_time_date_;}

  public getNazwa(): string {return this.nazwa_;}

  public getPunkty(): Punkt[] {return this.punkty_;}

  public getIloscSektorow(): number {return this.ilosc_sektorow_;}

  public getCzasyWSektorach(): number[] {return this.najlepsze_czasy_w_sektorach_;}

  public wypisz(): string {
    return "Tor: " + this.nazwa_ + ", Best Time: " + this.best_time_ + ", Best Time Date: " + this.best_time_date_ + ", Ilosc Sektorow: " + this.ilosc_sektorow_ + ", Najlepsze Czasy w Sektorach: " + this.najlepsze_czasy_w_sektorach_.join(", ");
  }
  public addPunkt(punkt: Punkt): void {
    if(punkt.czy_sek){
        this.ilosc_sektorow_++;
    }
    this.punkty_.push(punkt);
  }

  public setBestTime(time: number, date: Date): void {
    if(time >0 && time < this.best_time_){
        this.best_time_ = time;
        this.best_time_date_ = date;
    }
  }

  public setNajlepszeCzasyWSektorach(czas:number, sektor: number): void {
    if(sektor < this.ilosc_sektorow_ && sektor >= 0 && czas > 0 && czas < this.najlepsze_czasy_w_sektorach_[sektor]){
        this.najlepsze_czasy_w_sektorach_[sektor] = czas;
    }
  }
  abstract LiczCzas(): Promise<number>;
}


export class Petla extends Tor {
  constructor(name: string) {
    super(name);
  }
  override async LiczCzas(): Promise<number> {
    let czas: number = 0;
    let punkty: Punkt[] = this.getPunkty();
    return czas;
  }
}



export class Proba extends Tor {
  constructor(name: string) {
    super(name);
  }

  override async LiczCzas(): Promise<number> {
    let czas: number = 0;
    let punkty: Punkt[] = this.getPunkty();
    return czas;
  }
}

export class Przejazd{
  private tor_: Tor;
  private czas_: number=Number.MAX_SAFE_INTEGER;
  private czasy_w_sektorach_: number[] = [];
  private data_: Date;

  public wypisz(): string {
    return "Przejazd: Tor: " + this.tor_.getNazwa() + ", Czas: " + this.czas_ + ", Czasy w sektorach: " + this.czasy_w_sektorach_.join(", ") + ", Data: " + this.data_;
  }
  constructor(tor: Tor, data: Date) {
    this.tor_ = tor;
    this.data_ = data;
  }

  public setCzas(czas: number): void {
    if(czas > 0){
        this.czas_ = czas;
        this.tor_.setBestTime(czas, this.data_);
    }
  }

  public setNajlepszeCzasyWSektorach(): void {
    for(let i = 0; i < this.czasy_w_sektorach_.length; i++){
      this.tor_.setNajlepszeCzasyWSektorach(this.czasy_w_sektorach_[i], i);
    }
  }
}