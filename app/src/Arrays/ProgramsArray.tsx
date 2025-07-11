interface Program {
    programId?: number | null;
    link: string;
    programTitle: string
    programDescription?: string | null;
  }


  export const ProgramsArray: Array<Program> = [

    {
        programId: 1,
        link: '../Pages/Programs/PDF/Equipment.pdf',
        programTitle: 'Особливості експлуатації і технічного сервісу технологічного обладнання харчових виробництв',
    }

  ]